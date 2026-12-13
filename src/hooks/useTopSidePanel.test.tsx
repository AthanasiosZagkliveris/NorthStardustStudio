import { describe, expect, test } from "vitest";
import { renderHook } from "@testing-library/react";
import { useTopSidePanel, type SidePanel } from "./useTopSidePanel";

describe("the side panel opened last stands on top", () => {
    test("the Calendar opened over the Notes is on top; closed, the Notes are again", () => {
        const notes = renderHook(({ open }: { open: boolean }) => useTopSidePanel("notes" as SidePanel, open), { initialProps: { open: true } });
        expect(document.documentElement.dataset.topPanel).toBe("notes");
        const calendar = renderHook(({ open }: { open: boolean }) => useTopSidePanel("calendar" as SidePanel, open), { initialProps: { open: true } });
        expect(document.documentElement.dataset.topPanel).toBe("calendar");
        calendar.rerender({ open: false });
        expect(document.documentElement.dataset.topPanel).toBe("notes");
        notes.rerender({ open: false });
        expect(document.documentElement.dataset.topPanel).toBeUndefined();
    });
});
