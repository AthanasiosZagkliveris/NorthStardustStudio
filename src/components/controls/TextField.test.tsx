import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";

import TextField from "./TextField";

describe("TextField: the letters show at once, the page follows", () => {

    afterEach(() => cleanup());

    it("hands every change on in order, and the page draws the words", () => {
        const seen: string[] = [];
        function Page() {
            const [words, setWords] = useState("");
            return <><TextField ariaLabel="Note" list={false} value={words} onChange={next => { seen.push(next); setWords(next); }} /><p data-testid="echo">{words}</p></>;
        }
        render(<Page />);
        const box = screen.getByRole("textbox", { name: "Note" }) as HTMLTextAreaElement;
        fireEvent.change(box, { target: { value: "a" } });
        fireEvent.change(box, { target: { value: "ab" } });
        expect(seen).toEqual(["a", "ab"]);
        expect(box.value).toBe("ab");
        expect(screen.getByTestId("echo").textContent).toBe("ab");
    });

    it("shows a value the page sends that it did not send (an undo), and goes back to the page's value where the page did not take a change", () => {
        function Page() {
            const [words, setWords] = useState("a");
            // (The page takes only letters a to f, as a HEX box takes only hex.)
            return <>
                <TextField ariaLabel="Note" list={false} value={words} onChange={next => { if (/^[a-f]*$/.test(next)) setWords(next); }} />
                <button onClick={() => setWords("a")}>Undo</button>
            </>;
        }
        render(<Page />);
        const box = screen.getByRole("textbox", { name: "Note" }) as HTMLTextAreaElement;
        fireEvent.change(box, { target: { value: "ab" } });
        fireEvent.change(box, { target: { value: "abc" } });
        expect(box.value).toBe("abc");
        fireEvent.change(box, { target: { value: "abcz" } });
        expect(box.value).toBe("abc");
        fireEvent.click(screen.getByRole("button", { name: "Undo" }));
        expect(box.value).toBe("a");
    });

    it("leaves the box's inner text alone while typing, so the page is not restyled at every key", () => {
        function Page() {
            const [words, setWords] = useState("start");
            return <TextField ariaLabel="Note" list={false} value={words} onChange={setWords} />;
        }
        render(<Page />);
        const box = screen.getByRole("textbox", { name: "Note" }) as HTMLTextAreaElement;
        expect(box.value).toBe("start");
        const watch = new MutationObserver(() => undefined);
        watch.observe(box, { childList: true, characterData: true, subtree: true });
        fireEvent.change(box, { target: { value: "start a" } });
        fireEvent.change(box, { target: { value: "start ab" } });
        expect(box.value).toBe("start ab");
        expect(watch.takeRecords()).toEqual([]);
        watch.disconnect();
    });

});
