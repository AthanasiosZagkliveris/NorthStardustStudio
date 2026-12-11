import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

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

    it("keeps the newest words while the page is behind, and shows a value the page sends that it did not send (an undo)", () => {
        const onChange = vi.fn();
        const { rerender } = render(<TextField ariaLabel="Note" list={false} value="a" onChange={onChange} />);
        const box = screen.getByRole("textbox", { name: "Note" }) as HTMLTextAreaElement;
        fireEvent.change(box, { target: { value: "ab" } });
        fireEvent.change(box, { target: { value: "abc" } });
        // (The page draws the first change while the second is still on its way.)
        rerender(<TextField ariaLabel="Note" list={false} value="ab" onChange={onChange} />);
        expect(box.value).toBe("abc");
        rerender(<TextField ariaLabel="Note" list={false} value="abc" onChange={onChange} />);
        expect(box.value).toBe("abc");
        rerender(<TextField ariaLabel="Note" list={false} value="a" onChange={onChange} />);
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
