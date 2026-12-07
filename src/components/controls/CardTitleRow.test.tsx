import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { readFileSync } from "node:fs";

import CardTitleRow from "./CardTitleRow";

afterEach(cleanup);

describe("a card's title row places its x itself (owner, 2026-12-07)", () => {

    it("draws the x last, after every part of the title, and none without onRemove", () => {
        const remove = vi.fn();
        const { container, rerender } = render(<CardTitleRow onRemove={remove} removeLabel="Remove note"><span>Note</span><span>Call the printer</span></CardTitleRow>);
        const row = container.querySelector(".card-title-row")!;
        expect(row.lastElementChild?.matches("button.strategy-box-remove.card-title-remove")).toBe(true);
        fireEvent.click(row.lastElementChild!);
        expect(remove).toHaveBeenCalledOnce();
        rerender(<CardTitleRow><span>Note</span></CardTitleRow>);
        expect(container.querySelector(".card-title-remove")).toBeNull();
    });

    it("pushes the x to the right end of the line, on the title's middle (card-title-row.css)", () => {
        const css = readFileSync("src/styles/card-title-row.css", "utf8").replace(/\s+/g, "");
        expect(css).toContain(".card-title-row>.card-title-remove{margin-left:auto;align-self:center;}");
    });

});
