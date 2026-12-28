/* Part of FinancialModel.ts (FinancialModel.ts re-exports every part). */

import { type SourceId } from "../Sources.ts";
import { FUNDING_SCHEMES, type SchemeFacts } from "./fundingSchemeList.ts";
import { monthIndexOf } from "./CalculatedLines.ts";
import { type CostLine } from "./costs.ts";
import { BUSINESS_PEOPLE_GROUP_IDS } from "../answers/AnswerBusinessCapability.ts";
import { type StrategyMonthValue } from "../answers/AnswerUtils.ts";

/*
    FUNDING YOU CAN APPLY FOR (owner, 2026-12-15 08:25 UTC+2: "create a filter on what funding the app user is able to apply for, according the information,
    or what he has to change to be able to apply"; Questions 20 s27). Each country's national schemes for new businesses, each rule read from the scheme's
    own official page (Sources.ts, checked 2026-12-15), checked against what the founder has already answered:

    - the organisation's country and legal form (Legal Entity), the opening date (how long it has traded at the plan's first month),
    - the people it pays (the founders and the staff on the pay lines, at their most), and the first year's revenue.

    A rule the answers break says what to change ("Not yet"). What the app does not hold (age, residence, credit, gross assets) is named as a check, never
    guessed. A scheme that has closed, or whose rules are not published, is left out: Australia's Industry Growth Program closed on 11 December 2026,
    and New Zealand's training fund pays for courses, not the plan. Amounts are shown, never matched against the gap: a founder can use several.
*/

export type { SchemeFacts };

type SchemeStanding = "open" | "not-yet";

interface SchemeResult {
    id: string;
    name: string;
    gives: string;
    standing: SchemeStanding;
    /** The rules the answers break: each what to change. */
    changes: string[];
    /** What the app cannot tell: each what to make sure of. */
    checks: string[];
    /** Every rule, as the scheme says it. */
    rules: string[];
    source: SourceId;
}

/** The schemes of the organisation's country, each open or not yet, with what to change and what to check. */
export function fundingYouCanApplyFor(facts: SchemeFacts): SchemeResult[] {
    return FUNDING_SCHEMES.filter(scheme => scheme.country === facts.country).map(scheme => {
        const changes = scheme.rules.filter(rule => rule.met(facts) === false).map(rule => rule.change);
        const checks = scheme.rules.filter(rule => rule.met(facts) === null).map(rule => rule.change);
        return {
            id: scheme.id,
            name: scheme.name,
            gives: scheme.gives,
            standing: changes.length > 0 ? "not-yet" : "open",
            changes,
            checks,
            rules: scheme.rules.map(rule => rule.rule),
            source: scheme.source
        };
    });
}

/** Whole months from the opening date (ISO) to the plan's first month; 0 when it opens on or after it, or is not set. */
export function tradingMonthsAt(openingDate: string, planStart: StrategyMonthValue): number {
    return Math.max(0, -(monthIndexOf(openingDate.trim(), planStart) ?? 0));
}

/** The people the business pays at most: each founder, and the staff on the team pay lines (their quantity). */
export function paidPeople(founders: number, lines: readonly CostLine[]): number {
    const staff = lines
        .filter(line => line.counted && line.place !== undefined && (BUSINESS_PEOPLE_GROUP_IDS as readonly string[]).includes(line.groupId ?? "") && line.frequency === "monthly")
        .reduce((sum, line) => sum + Math.max(1, line.quantity ?? 1), 0);
    return founders + staff;
}
