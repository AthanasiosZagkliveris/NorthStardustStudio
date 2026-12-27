/**
 * A STAFF CARD'S CONTRACT, READ FROM ITS PLAN, NEVER ASKED (Questions 19 s4.28; plan "Staff cards", PR 2 S3; owner, 2026-12-27 04:10 UTC+2: "the staff cards are
 * connected to the taskbook"): an End date makes it fixed-term; without one, the same hours each week make it permanent, and hours that change from week to
 * week (or weeks with none) make it the country's own kind for that: an irregular hours worker in Great Britain (Working Time Regulations 1998, as amended
 * from 1 January 2024), a casual employee in Australia and New Zealand, variable hours elsewhere. null while the Taskbook plans fewer than 4 weeks.
 */
export type ContractKind = "permanent" | "fixed-term" | "irregular";

export function contractOf(endDate: string, weeks: readonly number[]): ContractKind | null {
    if (/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
        return "fixed-term";
    }
    const planned = weeks.filter(hours => hours > 0);
    if (planned.length < 4) {
        return null;
    }
    const mean = weeks.reduce((sum, hours) => sum + hours, 0) / weeks.length;
    const spread = Math.sqrt(weeks.reduce((sum, hours) => sum + (hours - mean) ** 2, 0) / weeks.length);
    // (Within a tenth of the average every week: the same hours. A public holiday week is not a change of contract, so the spread is read, not one week.)
    return spread <= mean * 0.1 ? "permanent" : "irregular";
}

/** The contract as the country names it. */
export function contractName(kind: ContractKind, country: string): string {
    if (kind === "permanent") {
        return "Permanent";
    }
    if (kind === "fixed-term") {
        return "Fixed-term";
    }
    return country === "GB" ? "Irregular hours" : country === "AU" || country === "NZ" ? "Casual" : "Variable hours";
}

/** What the law adds to the least pay for this contract: Australia's 25% casual loading (Fair Work Commission, the national minimum wage); else nothing. */
export function contractLoading(kind: ContractKind | null, country: string): number {
    return kind === "irregular" && country === "AU" ? 0.25 : 0;
}
