# 24. How start-up funding reaches a founder

Status: **research**, written 2026-12-11. How start-up funding actually reaches a founder in the six countries TILES serves (the UK first, the EU, the US, Canada, Australia and New Zealand); what the documents already say about funding, in one place with their owners; the Funding tile's every section, field, option and wording compared with the findings; the gaps; and a proposal, Periodic laid out as the Payment Plan's Instalments. Asked by the owner on 2026-12-11 (09:07 UTC+2): "Do online research regarding the funding. Check what options receiving it exist (specially in related countries). Are the existed in the app enough, or represent the reality, or need any changes? Could the periodic to be improved as layout, and to look like more to the costs one?"; and (09:19 UTC+2): "Check the docs if there is any information regarding the funding. After summarise the online research regarding the funding, create a proper document. Compare your findings with the app's funding card/section, and report back."

Related: Specifications 03-business-system/06 s8 to s18 (the funding sources' requirement), Questions 20 s4 (FN1) and s14 (the Funding tile as built), Specifications 06-workbook (the Funding Request), Design 2 s11 ("The payment plan", "Payment plan cells and Milestones"), Interface 8 (the help texts as built).

## Contents

1. [How the research was done](#1-how-the-research-was-done)
2. [What the documents already say](#2-what-the-documents-already-say)
3. [How funding is received, by country](#3-how-funding-is-received-by-country)
4. [The patterns](#4-the-patterns)
5. [Other facts that touch the Funding card](#5-other-facts-that-touch-the-funding-card)
6. [The Funding tile compared](#6-the-funding-tile-compared)
7. [The gaps](#7-the-gaps)
8. [The proposal](#8-the-proposal)
9. [Sources](#9-sources)

## 1. How the research was done

**Online.** The payment terms were read from the funders' own pages (government programmes, public banks, a research council, a platform's help centre), one funding competition's rules and one peer-reviewed study of venture capital contracts. Where a funder's page could not be read (Callaghan Innovation, New Zealand: its pages are behind a bot check) nothing below rests on it.

**In the documents.** Every document under `docs/` that names funding was read (the archive left out); section 2 lists what each says and who owns it. **In the app.** The Funding tile as drawn by `FinancialFoundationEditor.tsx` (`fundingCard`, `scheduleFields`, `loanTermFields`), its lists in `lists.ts` and its help texts in `financialFoundationTexts.ts`.

## 2. What the documents already say

Each fact keeps its owner; this table only says where it is.

| Topic | Owner | What it says, in brief |
|---|---|---|
| Why funding is asked, the order Costs → Funding Need → Capital & Funding → Financial Position | Specifications 03-business-system/06 s1 to s4 | The page answers whether the funding is enough and how long the money lasts |
| Origin of the money: Internal, External, Other | Specifications 03-business-system/06 s8 to s11 | External in three families (Non-repayable, Equity, Debt), a conservative list of types; Other deliberately limited |
| Internal removed; Founders' Capital read from Founders & Ownership | Questions 20 s14 | A source saved under Internal is read under Other; reinvested revenue is the forecast's own cash |
| The funding record's fields | Specifications 03-business-system/06 s12 | Name, category, type, provider, total amount, status, availability, timing, schedule, purpose, linked need, conditions |
| Statuses, and Expected ≠ Confirmed ≠ Available | Specifications 03-business-system/06 s13 | Planned to Completed / Closed; only confirmed money counts, when it arrives |
| Funding schedules | Specifications 03-business-system/06 s14 | One-time, Periodic (amount, frequency, start, end or number), Milestone-based (amount, date, condition), Other |
| Equity | Specifications 03-business-system/06 s15 | Investor, amount, timing, status, ownership %, conditions, purpose; the Legal Entity owns legal ownership |
| Loans and their schedule | Specifications 03-business-system/06 s16 to s18 | Lender, principal, rate, interest type, start, repayment start, frequency, number of payments, method; repayments calculated; principal is not an expense, interest is |
| FN1, how much of the business the founders would offer investors | Questions 20 s4 | None, Less than half, Half or more; hidden for sole traders; it orders the types when a card is added |
| The tile as built (Founders' Capital, External, Other; cards in three boxes) | Questions 20 s8 and s14 | Source & Amount, When It Arrives (or Loan Terms), What It Is For |
| The Funding Request in the Workbook | Specifications 06-workbook, "Funding Request" | Need, available now, confirmed future, gap, Use of Funds, Sources of Funds |
| Investors, lenders and grant bodies are not partner cards; dividends belong with funding | Research 2 | Financial resources stay in Funding and Capital |
| Payment timing changes the peak funding need | Research 2 (payment plans) | The lowest cash point is driven by the dates of the largest payments |

What no document said before this one: how each kind of funding actually arrives in the six countries (sections 3 to 5).

## 3. How funding is received, by country

| Country | Funding | How it arrives | Source |
|---|---|---|---|
| UK | Start Up Loan (British Business Bank) | £500 to £25,000, one payment; repaid over 1 to 5 years at a fixed 7.5% a year | F1 |
| UK | Innovate UK grant | Quarterly, in arrears, against a spend claim; about 10% held back until the end-of-project report is approved | F2, F3 |
| UK | R&D tax relief (SME payable credit) | Once a year, after the company tax return for the accounting period | F4 |
| EU | Horizon Europe grant | Pre-financing at the start, interim payments after each report (up to 90% of the total), a final payment that settles the rest; 5% to 8% held back and returned at the end | F5 |
| Germany | EXIST Startup Grant | A monthly stipend per founder for 12 months (€1,000 to €3,000 by qualification), plus one-off sums for equipment and coaching | F6 |
| Germany | Gründungszuschuss | Monthly: 6 months at the last unemployment benefit plus €300, then 9 more months at €300 (applied for separately) | F7 |
| France | ARCE | 60% of the remaining unemployment rights, in two instalments: half when the activity starts, the rest 6 months later | F8 |
| US | NSF SBIR Phase I | The award less $25,000 at the start; the $25,000 after the final report is approved | F9 |
| US | NSF SBIR Phase II | Tranches, the first at the start, the next typically every six months | F9 |
| US | SBA Microloan | Up to $50,000 (about $13,000 on average), one loan through a community lender, up to 6 years | F10 |
| Canada | Futurpreneur with BDC | Up to $75,000 in two loans, five-year terms, interest only in the first year | F11 |
| Canada | CanExport SMEs contribution | Reimbursed after the costs are paid; a claim every 3 months recommended, paid within 30 business days | F12 |
| Australia | Industry Growth Program grant | Payments to a schedule in the grant agreement, each after a progress report showing the spending; up to 50% of eligible spending | F13 |
| Australia | R&D Tax Incentive (refundable offset) | Once a year, in the company tax return, after the activities are registered (within 10 months of the year end) | F14 |
| Any | Reward crowdfunding (Kickstarter) | One payout 14 days after the campaign ends, all or nothing | F15 |
| Any | Venture capital | Usually one payment at closing; in almost 15% of financings only part is paid, the rest on later performance or actions | F16 |
| Any | SAFE (Y Combinator) | Paid now; turns into shares at the next priced round | F17 |

## 4. The patterns

1. **One payment.** Loans, most equity rounds, crowdfunding (F1, F10, F11, F15, F16, F17).
2. **Regular payments of one amount.** Stipends paid monthly (F6, the first 6 months of F7).
3. **Regular payments of different amounts.** A phase ends (F7), each claim follows that quarter's spending (F2, F12), or the last part is held back until the final report (F2, F5, F9).
4. **A few uneven instalments.** Half now and half in 6 months (F8); pre-financing, interim and final (F5); tranches every six months (F9).
5. **On a milestone.** Released when a stage is reached or a report is accepted (F13, F16).
6. **Once a year, afterwards.** Tax credits after the tax return (F4, F14).
7. **Paid after the spending.** Many grants reimburse costs already paid (F2, F5, F12, F13): the founder needs the cash first. The payment's date, not its amount, changes the cash flow.

## 5. Other facts that touch the Funding card

| Fact | Source | What it means for the card |
|---|---|---|
| Grants pay only a share of the costs: up to 70% (Innovate UK, research) or 45% (development) for a small business; up to 50% (Industry Growth Program); the rest "must be funded by the organisations receiving the grant" | F18, F13 | The founder needs other money for the rest |
| Crowdfunding takes fees before paying: Kickstarter 5% plus 3% to 5% for payments | F19 | The money that arrives is less than the amount pledged |
| Some loans start with interest only (Futurpreneur and BDC: the first year) | F11 | A later repayment start |
| A SAFE's share is known at signing for the post-money version; it becomes shares later | F17 | The ownership % may be typed, or left for later |
| Tax credits are a refund of part of the R&D spending, claimed after the year ends | F4, F14 | A non-repayable source paid once a year |

## 6. The Funding tile compared

| Part | Field or option | Fits reality? | Note |
|---|---|---|---|
| Dialog | Founders' Capital (read only) | Yes | |
| Dialog | External: Non-repayable, Equity, Debt | Yes | The three families every source above falls into |
| Dialog | Other | Yes | Reward crowdfunding, friends & family, in-kind |
| Dialog | FN1, share offered to investors | Yes | |
| Source & Amount | Funding Type: Grant, Subsidy, Award / Competition, Other Non-repayable Funding | Yes | A tax credit (F4, F14) has no type of its own; Other Non-repayable Funding holds it |
| Source & Amount | Funding Type: Angel, Venture, Equity Investment, Equity Crowdfunding | Yes | A SAFE (F17) is an Equity Investment |
| Source & Amount | Funding Type: Bank Loan, Business Loan, Microloan, Credit Facility, Other Debt | Yes | A Credit Facility is drawn when needed; the card treats it as a loan paid in full at its start |
| Source & Amount | Funding Type (Other): Reward Crowdfunding, Friends & Family, In-kind Contribution, Other | Yes | |
| Source & Amount | Provider / Source, Lender, Investor | Yes | |
| Source & Amount | Total Amount, Principal Amount | Yes | For crowdfunding the founder must type what arrives after fees (s5) |
| Source & Amount | Status: Planned, Preparing, Requested / Applied, Approved / Agreed, Received / Available, Completed / Closed | Yes | Matches how grants and rounds progress |
| Source & Amount | Received So Far, and the line Received · Confirmed future · Pending | Yes | |
| When It Arrives | Funding Schedule: One-time | Yes | Patterns 1 and 6 |
| When It Arrives | Funding Schedule: Periodic (Amount per Period, Frequency, Starts, Number of Periods) | **Partly** | Pattern 2 only; patterns 3 and 4 cannot be typed (one amount for every period) |
| When It Arrives | Frequency: Monthly, Quarterly, Annually | **Partly** | No every 6 months (F8, F9) |
| When It Arrives | Funding Schedule: Milestone-based | Yes | Pattern 5 |
| When It Arrives | Funding Schedule: Other (How It Is Received, Expected) | Yes | |
| When It Arrives | Ownership / Equity (%) | Yes | Optional, as a SAFE may need |
| Loan Terms | Interest Rate, Interest Type, Loan Start, Repayment Start, Repayment Frequency, Number of Payments, Repayment Method | Yes | An interest-only first year is a later Repayment Start (F11) |
| What It Is For | Purpose, Conditions, Linked Funding Need | Yes | A grant's own share of the costs (s5) can only be written in Conditions |
| Help texts | Capital & Funding "i", External and Other "i" | Yes | They say what each family obliges |

## 7. The gaps

| # | Gap | Weight | Recommendation |
|---|---|---|---|
| G1 | Periodic holds one amount for every period: a held-back last payment (Innovate UK, NSF, Horizon Europe), a second phase (Gründungszuschuss) or claims of different sizes cannot be typed | High | Instalments (s8) |
| G2 | Frequency has no every 6 months (ARCE, NSF Phase II) | Medium | Instalments (s8): the months follow from the first and the last |
| G3 | A grant that pays only a share of the costs is not shown as leaving the rest to be found | Low | No change: the Funding Need already counts every cost, so the rest shows as part of the gap |
| G4 | Crowdfunding fees: the amount typed may be the pledged sum | Low | No change for the Beta |
| G5 | Tax credits have no type of their own | Low | No change: Other Non-repayable Funding with a One-time schedule holds them |
| G6 | A Credit Facility is modelled as a loan paid in full | Low | No change for the Beta |

## 8. The proposal

Asked by the owner on 2026-12-11 (09:28 UTC+2): "Make a proposal, that would reflects the reality, and fit the app's style." It reuses the Payment Plan as it is (Design 2 s11 "The payment plan", "Payment plan cells and Milestones"; Foundation 1 part D s13), so a funding source's schedule reads as a cost's payments do: the cost's plan says when the money leaves, the source's schedule when it arrives.

**The Funding Schedule's options, as the Payment Plan's types:**

| Option | Was | Fields | Covers (s4) |
|---|---|---|---|
| One-time | One-time | Expected (month) | 1 and 6: a loan, a round, crowdfunding, a tax credit |
| **Instalments** | Periodic | The count beside the dropdown, then numbered rows: amount, percent, month; the Total under the percents | 2, 3, 4 and 7: stipends, quarterly claims, a held-back last payment, a second phase, half now and half in 6 months, tranches |
| **Milestones** | Milestone-based | As built (`MilestoneRows`): each milestone's name, then its amount and month | 5: a stage reached, a report accepted |
| Other | Other | How It Is Received, Expected | Anything else |

**Instalments, row by row** (the Payment Plan's Instalments, with the source's months in place of the cost's dates):

```
Funding Schedule (i)   [ 4 ]  [ Instalments  v ]
    1.  [ 3,000 ]  [ 25 % ]  [ Jan 2027 ]
    2.  [ 3,000 ]  [ 25 % ]  [ Apr 2027 ]
    3.  [ 3,000 ]  [ 25 % ]  [ Jul 2027 ]
    4.  [ 3,000 ]  [ 25 % ]  [ Oct 2027 ]
        Total                100 %
```

- The count (XS) stands over the percents and the dropdown over the months, as the Payment Plan's count and type.
- The rows start as equal shares of the source's Total Amount; the amount and the percent are one figure (typing either sets the other).
- The first and the last month are typed; the months between follow evenly, as the Payment Plan's dates do (monthly, quarterly, every 6 months or yearly all come from the first and last month, so no Frequency field is needed).
- Any amount or month can then be changed: a smaller last payment (Innovate UK's 10%, NSF's $25,000), a lower second phase (Gründungszuschuss), a claim paid after the quarter.
- The Total takes the alarm colour while the rows do not make 100%, as the Payment Plan's.
- A source saved as Periodic opens as Instalments: its Number of Periods is the count, Starts the first month, the last month follows from its frequency, and its amount per period each row's amount. Nothing is lost.

**The words.** "Instalments" and "Milestones" are the Payment Plan's own (one word for one thing across the app); "Periodic" and "Milestone-based" leave the list. The Funding Schedule's "i" follows: "Instalments: several payments, each with its amount and month."

**Decided and proposed after (2026-12-11).** No Advance & Balance (owner, 10:11 UTC+2: "The deposit and balance work in the begining and at the end of a work. I think in this case does not need, it could be absorb by the instalments"): an advance and its balance are two Instalments. Proposed: Other removed, since none of the schemes in s3 needs it and it counts as One-time; a saved Other source would open as One-time, its note moved into Conditions. The options would then be One-time, Instalments, Milestones.

**What does not change.** Every other field of the card (s6); the gaps G3 to G6 (s7). The milestones' own layout is handled with the December 11 layout round. G2 (every 6 months) needs no new option: two instalments six months apart.

## 9. Sources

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
- F17. Y Combinator, "The SAFE", https://www.ycombinator.com/safe/
- F18. Innovate UK, "Smart grants: November 2024", funding rules, https://apply-for-innovation-funding.service.gov.uk/competition/2057/overview/94b01162-f7ac-45b1-aede-ce7663a3be3a
- F19. Kickstarter Help Center, "What are the fees?", https://help.kickstarter.com/hc/en-us/articles/115005028634
