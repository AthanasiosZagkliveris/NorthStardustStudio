/* Part of FinancialModel.ts (FinancialModel.ts re-exports every part). */

/*
    A LOSS CARRIED FORWARD (owner's go 2026-12-28, "Correct the financial cards", error 6; Questions 20 s31; Research 25): a business's tax on profit is worked
    out after the losses of the earlier months of the plan, in all six countries, until they are used up. The tax authorities' own pages:

    - GB: a company's trading loss is carried forward "to deduct from profits of future accounting periods, as long as the trade continues" (HMRC, Carry
      forward Corporation Tax losses); a sole trader's against the first later profits of the same trade (HMRC, Business Income Manual BIM85060).
    - IE: "without time limit, against trading income of the same trade in future accounting periods" (Revenue, Corporation Tax trading losses).
    - US: a net operating loss is carried forward; from 2021 its deduction is at most 80% of the year's taxable income (IRS, Publication 536 update).
    - CA: non-capital losses "carry back 3 years and forward 20 years" (CRA, line 25200): every plan is shorter.
    - AU: a company can "carry forward a tax loss indefinitely" while it keeps the same majority owners or passes the business continuity test (ATO,
      How to claim a tax loss).
    - NZ: a company carries a loss forward when it meets the shareholder continuity or the business continuity test (IRD, Carrying company losses forward).

    The tests on owners and business are taken as met: a start-up's founders keep it through the plan.
*/

/** The share of a profit a loss carried forward may reduce: 80% in the United States (IRC s172, from 2021), all of it elsewhere. */
export function lossReliefCap(country: string): number {
    return country.trim().toUpperCase() === "US" ? 0.8 : 1;
}

/**
 * A pool of losses, used against later profits. `taxable` takes a profit (a month's, or a year's so far) and gives what is taxed after the pool, without
 * using it up; `close` ends a period on its result: a loss adds to the pool, a profit uses what it was relieved by.
 */
export function lossPool(cap: number) {
    let pool = 0;
    const relief = (profit: number) => profit <= 0 ? 0 : Math.min(pool, profit * cap);
    return {
        taxable: (profit: number) => Math.max(0, profit - relief(profit)),
        close: (profit: number) => {
            if (profit < 0) {
                pool += -profit;
            } else {
                pool -= relief(profit);
            }
        },
        get held() { return pool; }
    };
}
