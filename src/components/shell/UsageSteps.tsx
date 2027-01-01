import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { OrganizationService } from "../../services/OrganizationService";
import { foundationCompleted } from "../../services/ProgressService.ts";
import { isExampleOrganization } from "../../services/ExampleOrganizations.ts";
import { UsageCounts } from "../../services/UsageCountService";

/** What the steps already counted on this device: the first own Organisation opened, and each Organisation's completed Systems. Kept here, never sent. */
const KEY = "northstardust-usage-steps";

interface Steps {
    first?: boolean;
    completed: Record<string, string[]>;
}

function read(): Steps | null {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
        return saved && typeof saved === "object" ? { completed: {}, ...saved } as Steps : null;
    } catch {
        return null;
    }
}

/**
 * THE STEPS OF THE USAGE COUNTS (Research 28, s3): each time a screen opens in the founder's own Organisation (the two examples aside), its first opening on
 * the device counts as "first-organisation", and each System completed since the last look as "system-completed". The Systems already completed when the counts
 * began are kept without counting, so only a completion from then on counts. Draws nothing.
 */
export default function UsageSteps() {
    const location = useLocation();

    useEffect(() => {
        const id = OrganizationService.getSelected();
        const summary = id ? OrganizationService.getSummary(id) : null;
        if (!id || !summary || isExampleOrganization(id, summary.name) || location.pathname === "/") {
            return;
        }
        // (The first look on this device keeps every own Organisation's completed Systems as they are, without counting them.)
        const steps: Steps = read() ?? {
            completed: Object.fromEntries(OrganizationService.list()
                .filter(entry => !isExampleOrganization(entry.id, entry.name))
                .map(entry => [entry.id, foundationCompleted(entry.id)]))
        };
        if (!steps.first) {
            UsageCounts.step("first-organisation", summary);
        }
        const before = steps.completed[id] ?? [];
        const done = foundationCompleted(id);
        done.filter(system => !before.includes(system)).forEach(system => UsageCounts.step("system-completed", summary, system));
        localStorage.setItem(KEY, JSON.stringify({ first: true, completed: { ...steps.completed, [id]: done } }));
    }, [location.pathname]);

    return null;
}
