import { useEffect } from "react";

/** The side panels that can stand open together: the Notes and the Calendar. */
export type SidePanel = "notes" | "calendar";

/**
 * The side panel opened last stands on top (owner, 2026-12-13: "if the notes is open, and click on the calendar, it does not appear on top but
 * below it only"; Design 2 s10, "The panel opened last is on top"). Opening a panel names it on the root (`data-top-panel`); the stylesheets lower
 * the other one under it. Closing it gives the place back to the one still open.
 */
export function useTopSidePanel(panel: SidePanel, open: boolean): void {
    useEffect(() => {
        if (!open) {
            return;
        }
        const root = document.documentElement;
        const before = root.dataset.topPanel;
        root.dataset.topPanel = panel;
        return () => {
            if (root.dataset.topPanel === panel) {
                if (before && before !== panel) {
                    root.dataset.topPanel = before;
                } else {
                    delete root.dataset.topPanel;
                }
            }
        };
    }, [panel, open]);
}
