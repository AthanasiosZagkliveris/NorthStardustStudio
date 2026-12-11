# 24. Receiving funding

Status: **research**, written 2026-12-11. How start-up funding actually reaches a founder's bank account in the six countries TILES serves (the UK first, the EU, the US, Canada, Australia and New Zealand), checked against the Funding Schedule of a funding source (One-time, Periodic, Milestone-based, Other), and a proposal for Periodic laid out as the Payment Plan's Instalments. Asked by the owner on 2026-12-11 (09:07 UTC+2): "Do online research regarding the funding. Check what options receiving it exist (specially in related countries). Are the existed in the app enough, or represent the reality, or need any changes? Could the periodic to be improved as layout, and to look like more to the costs one?"

Related: Specifications 03-business-system/06 s12 to s16 (the funding record, statuses and schedules), AI 9 s11 ("The payment plan", "Payment plan cells and Milestones"), `src/framework/engine/financial/lists.ts` (`FUNDING_SCHEDULES`, `PERIOD_FREQUENCIES`), `src/components/interview/cards/MilestoneRows.tsx`.

## Contents

1. [How the research was done](#1-how-the-research-was-done)
2. [How funding is received, by country](#2-how-funding-is-received-by-country)
3. [The patterns](#3-the-patterns)
4. [The app's schedules against reality](#4-the-apps-schedules-against-reality)
5. [The proposal](#5-the-proposal)
6. [Sources](#6-sources)

## 1. How the research was done

The payment terms were read from the funders' own pages (government programmes, public banks, a research council, a platform's help centre) and from one peer-reviewed study of venture capital contracts; where a funder's page could not be read (Callaghan Innovation, New Zealand) nothing below rests on it. The app's side was read from the specification (Specifications 03-business-system/06 s14) and the code (`lists.ts`, `stored.ts`, `funding.ts`, `FinancialFoundationEditor.tsx`).

## 2. How funding is received, by country

| Country | Funding | How it arrives | Source |
|---|---|---|---|
| UK | Start Up Loan (British Business Bank) | £500 to £25,000, one payment; repaid over 1 to 5 years at a fixed 7.5% a year | F1 |
| UK | Innovate UK grant | Quarterly, in arrears, against a spend claim; about 10% of the grant held back until the end-of-project report is approved | F2, F3 |
| UK | R&D tax relief (SME payable credit) | Once a year, after the company tax return is filed for the accounting period | F4 |
| EU | Horizon Europe grant | A pre-financing payment at the start, interim payments after each report (up to 90% of the total), a final payment that settles the rest; 5% to 8% held back for the insurance mechanism and returned at the end | F5 |
| Germany | EXIST Startup Grant | A monthly stipend per founder for 12 months (€1,000 to €3,000 by qualification), plus one-off sums for equipment and coaching | F6 |
| Germany | Gründungszuschuss | Monthly: 6 months at the last unemployment benefit plus €300, then 9 more months at €300 (applied for separately) | F7 |
| France | ARCE | 60% of the remaining unemployment rights, in two instalments: half when the activity starts, the rest 6 months later | F8 |
| US | NSF SBIR Phase I | The award less $25,000 at the start; the $25,000 after the final report is approved | F9 |
| US | NSF SBIR Phase II | Tranches, the first at the start and the next typically every six months; amounts can be asked for in the proposal | F9 |
| US | SBA Microloan | Up to $50,000 (about $13,000 on average), one loan through a community lender, up to 6 years | F10 |
| Canada | Futurpreneur with BDC | Up to $75,000 in two loans, five-year terms, interest only in the first year | F11 |
| Canada | CanExport SMEs contribution | Reimbursed after the costs are paid; a claim every 3 months recommended, paid within 30 business days | F12 |
| Australia | Industry Growth Program grant | Payments to an agreed schedule in the grant agreement, each after a satisfactory progress report showing the spending | F13 |
| Australia | R&D Tax Incentive (refundable offset) | Once a year, claimed in the company tax return after the activities are registered (within 10 months of the year end) | F14 |
| Any | Reward crowdfunding (Kickstarter) | One payout 14 days after the campaign ends, all or nothing | F15 |
| Any | Venture capital | Usually one payment at closing; in almost 15% of financings only part is paid, the rest on later performance or actions | F16 |

## 3. The patterns

1. **One payment.** Loans, most equity rounds, crowdfunding (F1, F10, F11, F15, F16).
2. **Regular payments of one amount.** Stipends and allowances paid monthly (F6, the first 6 months of F7).
3. **Regular payments of different amounts.** The same frequency, but the amount changes: a phase ends (F7: 6 months, then 9 months at €300), each claim follows that quarter's spending (F2, F12), or the last payment is held back until the final report (F2: about 10%; F5: 5% to 8%; F9: $25,000).
4. **A few uneven instalments.** Two or three payments at set dates: half now and half in 6 months (F8), pre-financing, interim and final (F5), tranches every six months (F9).
5. **Payment on a milestone.** Released when a stage is reached or a report is accepted (F13, F16).
6. **Once a year, afterwards.** Tax credits paid after the tax return (F4, F14).
7. **Paid after the spending.** Many grants reimburse costs already paid (F2, F5, F12, F13): the founder needs the cash first. The payment's date, not its amount, is what changes the cash flow.

## 4. The app's schedules against reality

| Pattern (s3) | App today | Fits? |
|---|---|---|
| 1. One payment | One-time: Expected month | Yes |
| 2. Regular, one amount | Periodic: Amount per Period, Frequency, Starts, Number of Periods | Yes |
| 3. Regular, different amounts | Periodic holds one amount for every period | **No**: a held-back last payment or a second phase cannot be entered |
| 4. A few uneven instalments | Periodic (equal only) or Milestone-based (a name is asked for each payment) | **Partly**: ARCE's two halves fit Periodic only with a 6-month frequency, which the list lacks (Monthly, Quarterly, Annually) |
| 5. On a milestone | Milestone-based: name, amount, month | Yes |
| 6. Once a year, afterwards | One-time, or Periodic Annually | Yes (a tax credit is typed as Other Non-repayable Funding) |
| 7. Paid after the spending | The founder dates each payment when it arrives | Yes, when each payment can be dated (needs pattern 3) |

The four schedules are the right four: every pattern found is one of them, and none needs a fifth. What falls short is inside Periodic: it assumes every period pays the same, which three of the ten grant schemes above do not (F2, F5, F7, F9), and its frequencies lack every 6 months (F8, F9).

## 5. The proposal

**P1. Periodic laid out as the Payment Plan's Instalments** (the owner's question; the existing part, AI 9 s11 "The payment plan" and "Payment plan cells and Milestones"):

- Under Funding Schedule: a row "Payments" with the count (XS, over the percents) and the Frequency dropdown (over the dates), as the Payment Plan's count and type.
- That many numbered rows, each: order number, amount, percent, month (the month picker the funding milestones already use). The amount and percent are one figure of the source's Amount (typing either sets the other).
- Equal shares and evenly spaced months by default, from the first row's month and the frequency; every amount and month can then be changed (pattern 3 and 7).
- The Total row under the percents, in the alarm colour while it is not 100% (as the Payment Plan).
- Replaces Amount per Period, Starts and Number of Periods; a saved Periodic source is read into rows (its amount, start and count), nothing lost.

**P2. "Every 6 months" added to Frequency** (pattern 4: ARCE, NSF Phase II).

One-time, Milestone-based and Other stay as they are; the milestones' layout is handled with the December 11 layout round.

## 6. Sources

- F1. GOV.UK, "Apply for a Start Up Loan for your business", https://www.gov.uk/apply-start-up-loan
- F2. GrantTree, "What happens after you win an Innovate UK grant", https://granttree.co.uk/blog/grant-funding/what-you-need-after-winning-innovate-uk-grant/
- F3. UKRI, "What happens if you receive a funding offer", https://www.ukri.org/councils/innovate-uk/guidance-for-applicants/general-guidance/what-happens-if-you-receive-a-funding-offer/
- F4. GOV.UK, "Make a claim for R&D tax relief on your Company Tax Return", https://www.gov.uk/guidance/make-a-claim-for-rd-tax-relief-on-your-company-tax-return
- F5. FFG (Austrian Research Promotion Agency), "Grant payments in Horizon Europe", https://www.ffg.at/en/europe/heu/legal-financial/theme_grant-payments
- F6. EXIST (German Federal Ministry for Economic Affairs), "exist Startup Grant", https://exist.de/en/programm/gruendungsstipendium/
- F7. Bundesagentur für Arbeit, "Gründungszuschuss", https://www.arbeitsagentur.de/en/node/6230
- F8. Service-Public.fr, "Aide à la reprise ou à la création d'entreprise (Arce)", https://entreprendre.service-public.gouv.fr/vosdroits/F15252
- F9. NSF America's Seed Fund, "Post-award", https://seedfund.nsf.gov/solicitation-post-award/
- F10. U.S. Small Business Administration, "Microloans", https://www.sba.gov/funding-programs/loans/microloans
- F11. Futurpreneur, "Startup Program", https://futurpreneur.ca/offering/core-startup/
- F12. Trade Commissioner Service (Government of Canada), "CanExport SMEs recipient guide", https://www.tradecommissioner.gc.ca/en/our-solutions/funding-financing-international-business/canexport-smes/recipient-guide.html
- F13. business.gov.au, "Industry Growth Program: Commercialisation and Growth grant opportunity guidelines", s10.3 and s12.2.1, https://business.gov.au/grants-and-programs/industry-growth-program
- F14. Australian Taxation Office, "Steps for claiming R&D tax offset", https://www.ato.gov.au/businesses-and-organisations/income-deductions-and-concessions/incentives-and-concessions/research-and-development-tax-incentive-and-concessions/research-and-development-tax-incentive/steps-for-claiming-r-d-tax-offset
- F15. Kickstarter Help Center, "If my project is successfully funded, how do I receive my funds?", https://help.kickstarter.com/hc/en-us/articles/360010120934
- F16. Kaplan, S. N. and Strömberg, P. (2003), "Financial Contracting Theory Meets the Real World: An Empirical Analysis of Venture Capital Contracts", Review of Economic Studies 70, 281-315, s3.7
