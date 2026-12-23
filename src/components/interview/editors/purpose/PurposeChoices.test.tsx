import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";

import MissionChoices from "./MissionChoices";
import ValuesChoices from "./ValuesChoices";
import { MISSION_QUESTIONS, PB13_LABEL, VALUE_KINDS, VISION_QUESTIONS } from "../../../../framework/engine/choices/MissionChoices";

/* THE MISSION'S AND THE VISION'S QUESTIONS AND THE VALUES' CHOICES ON SCREEN (Questions 9, sections 8 and 9; PB13 to PB18): an answer writes the draft into an empty text, never into a written one. */

afterEach(cleanup);

let saved: Record<string, unknown> = {};

function Texts({ text, start }: { text: "mission" | "vision"; start: Record<string, unknown> }) {
    const [value, setValue] = useState(start);
    saved = value;
    return <MissionChoices text={text} value={value} onChange={setValue} />;
}

function Values({ start }: { start: Record<string, unknown> }) {
    const [value, setValue] = useState(start);
    saved = value;
    return <ValuesChoices value={value} onChange={setValue} />;
}

const tickFirst = (label: string) => {
    const box = within(screen.getByRole("group", { name: label })).getAllByRole("checkbox")[0];
    act(() => { fireEvent.click(box); });
};

describe("the Mission's and the Vision's questions, PB14 to PB18", () => {

    const type = (label: string, words: string) => act(() => { fireEvent.change(screen.getByRole("textbox", { name: label }), { target: { value: words } }); });

    it("draw the Mission's three questions and write its draft into an empty Mission", () => {
        render(<Texts text="mission" start={{}} />);
        type(MISSION_QUESTIONS[0].label, "busy dog owners in Cork");
        type(MISSION_QUESTIONS[1].label, "walk and mind their dogs");
        expect(saved.mission).toBe("We walk and mind their dogs for busy dog owners in Cork.");
    });

    it("draw the Vision's two questions and write its draft into an empty Vision", () => {
        render(<Texts text="vision" start={{}} />);
        type(VISION_QUESTIONS[1].label, "a team of six walkers");
        expect(saved.vision).toBe("We will be a team of six walkers.");
    });

    it("never write into a Mission the founder wrote", () => {
        render(<Texts text="mission" start={{ mission: "Our own words." }} />);
        type(MISSION_QUESTIONS[1].label, "walk and mind their dogs");
        expect(saved.mission).toBe("Our own words.");
    });

});

describe("the Values' kinds, PB13", () => {

    it("start a line of the Values for each kind ticked, in empty Values", () => {
        render(<Values start={{}} />);
        tickFirst(PB13_LABEL);
        expect(String(saved.values).trim()).toBe(VALUE_KINDS[0].word + ":");
    });

    it("never write into Values the founder wrote", () => {
        render(<Values start={{ values: "Honesty: we say what we do." }} />);
        tickFirst(PB13_LABEL);
        expect(saved.values).toBe("Honesty: we say what we do.");
    });

});
