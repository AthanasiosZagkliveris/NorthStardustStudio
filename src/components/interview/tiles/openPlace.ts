import { systems } from "../../../data/systems";
import { OrganizationService } from "../../../services/OrganizationService";
import { SETTINGS_INDEX } from "../../menu/settingsIndex";
import { fieldLocation } from "./openField";
import type { LinkTarget } from "../../../types/linkTarget";

type Navigate = (to: string, options?: { state?: unknown }) => void;

/** Where Back returns to from Settings: the screen the link was pressed on. */
type From = { pathname: string; state?: unknown };

/**
 * OPENS AN INTERNAL LINK WHERE IT POINTS (Design 2 s10, "Every internal link opens the exact card"; LinkTarget, types/linkTarget.ts): its Organisation first
 * where another is open, then the page, and on it the card or the field (the page lands there: Conversation.tsx hands the state to focusCard or focusField,
 * jumpTo.ts). The one way every link of the app opens a place.
 */
export function openPlace(navigate: Navigate, target: LinkTarget, from?: From): void {

    if (target.organizationId && OrganizationService.getSelected() !== target.organizationId) {
        OrganizationService.setSelected(target.organizationId);
    }

    if (target.kind === "setting") {
        const anchor = SETTINGS_INDEX.find(setting => setting.label === target.label)?.anchor;
        navigate("/settings", { state: { ...(anchor ? { land: anchor } : {}), ...(from ? { from } : {}) } });
        return;
    }

    // (A task or a day of leave: the Workbook at its Taskbook, the tab, the person's card and the row in view (the Taskbook, T4).)
    if (target.kind === "taskbook") {
        navigate("/workbook", { state: { tab: "taskbook", taskbook: { tab: target.tab, person: target.person, row: target.row }, ...(from ? { from } : {}) } });
        return;
    }

    if (target.kind === "field") {
        const location = fieldLocation(target.key, target.anchors ?? []);
        if (location) {
            navigate(location.pathname, { state: location.state });
        }
        return;
    }

    const system = systems.find(candidate => candidate.number === target.systemNumber);
    if (!system) {
        return;
    }

    navigate("/introduction", {
        state: target.kind === "card"
            ? { system, targetSectionNumber: target.sectionNumber, focusField: { key: "", card: { ids: [target.card], ...(target.field ? { field: target.field } : {}) } } }
            : { system, targetSectionNumber: target.sectionNumber }
    });

}
