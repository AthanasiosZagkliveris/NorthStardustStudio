import { systems } from "../data/systems";
import { frameworkRegistry } from "../framework/engine/FrameworkRegistry";
import { AnswerType } from "../framework/enums/AnswerType";
import { asLegalEntityValue } from "../framework/engine/answers/AnswerUtils.ts";
import { type BusinessNeed, businessSectionNeeds, pageOneNeeds } from "../framework/engine/BusinessUnlock.ts";
import { OrganizationService } from "../services/OrganizationService";
import { IDENTITY_SYSTEM_NUMBER } from "./conversationHelpers.ts";

/**
 * THE IDENTITY ANSWERS THE BUSINESS SYSTEM WAITS FOR, read straight from storage (as crossSystemReaders.ts reads another System's answers: no Session opened, so
 * none of Identity's migrations runs as a side effect): its Legal Entity answer, found by its kind, never its number. Undefined while nothing is saved.
 */
function identityEntityOf(organizationId: string | null | undefined) {
    const identity = systems.find(candidate => candidate.id === "identity");
    if (!organizationId || !identity || !frameworkRegistry.exists(identity.id)) {
        return undefined;
    }
    const section = frameworkRegistry.getFramework(identity.id).sections.find(candidate => candidate.answer?.type === AnswerType.LegalEntity);
    const state = OrganizationService.loadSystemState(organizationId, IDENTITY_SYSTEM_NUMBER) as { responses?: Array<{ sectionNumber: number; value?: unknown }> } | null;
    const raw = section ? state?.responses?.find(response => response.sectionNumber === section.number)?.value : undefined;
    return raw === undefined ? undefined : asLegalEntityValue(raw);
}

/** What the Business System's tile waits for (list A: BusinessUnlock.ts, U2). */
export function businessTileNeeds(organizationId: string | null | undefined): BusinessNeed[] {
    return pageOneNeeds(identityEntityOf(organizationId));
}

/** What one Business System page waits for (U3): list A on page 1, list B on pages 2 and 3. */
export function businessPageNeeds(organizationId: string | null | undefined, sectionNumber: number): BusinessNeed[] {
    return businessSectionNeeds(identityEntityOf(organizationId), sectionNumber);
}
