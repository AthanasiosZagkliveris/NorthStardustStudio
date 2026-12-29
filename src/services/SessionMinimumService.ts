import { readFoundation } from "../framework/engine/businessDocuments/reading.ts";
import { offeringEconomicsOf } from "../framework/engine/financial/offeringEconomics.ts";
import { unitsProduced } from "../framework/engine/financial/stockLine.ts";
import { sessionMinimums } from "../framework/engine/financial/sessionMinimum.ts";
import { peopleASession } from "../framework/engine/capability/activityHours.ts";
import type { InterviewSession } from "../framework/interview/InterviewSession.ts";
import { OrganizationService } from "./OrganizationService";
import { StorageService } from "./StorageService";

/** The last answer, by what it was calculated from: the Foundation page redraws at every key, and the model is read again only when the Business System changed. */
let last: { key: string; value: Record<string, number> } | null = null;

/**
 * THE FEWEST PARTICIPANTS EACH CLASS OR EVENT CAN RUN WITH (sessionMinimum.ts), from the Organisation's answers as the documents read them: the Business System
 * open now (`business`, its answers not yet written down included), the other Systems as saved.
 */
export function organisationSessionMinimums(organizationId: string | null, business: InterviewSession | null): Record<string, number> {
    if (!organizationId || !business) {
        return {};
    }
    try {
        const globalSettings = OrganizationService.getGlobalSettings(organizationId);
        const key = organizationId + "|" + JSON.stringify(business.toJSON()) + "|" + JSON.stringify(globalSettings ?? null);
        if (last?.key === key) {
            return last.value;
        }
        const f = readFoundation({
            identity: StorageService.loadInterview(organizationId, 1),
            business,
            organisationName: OrganizationService.getSummary(organizationId)?.name ?? "",
            globalSettings
        });
        // (The people a session as Cost of each Offering counts them: the places sold over the sessions the Taskbook dates, else the average.)
        const sales: Record<string, number> = {};
        f.outlook.streams.forEach(entry => { sales[entry.stream.offeringId] = (sales[entry.stream.offeringId] ?? 0) + entry.volume; });
        const people = Object.fromEntries(Object.keys(sales).map(id => [id, peopleASession(f.capability, id, sales[id])]));
        const value = sessionMinimums(offeringEconomicsOf(f.outlook, f.lines, unitsProduced(f.stock), f.capability).rows, f.capability.delivery, people);
        last = { key, value };
        return value;
    } catch {
        return {};
    }
}
