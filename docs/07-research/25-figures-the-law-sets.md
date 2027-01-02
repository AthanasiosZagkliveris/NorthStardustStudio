# 25. Figures the law sets

Status: **research**, written 2026-12-14. Every figure, list and edition in TILES that a law, a regulator or a published standard sets and that changes over time: where each lives today, when it was checked and when it next changes; how such a register of "rules in force" is usually structured and kept (with sources); the register proposed for TILES, its checks and how the app updates; and a review of the Review section in the Workbook and the Handbook. Asked by the owner on 2026-12-14 (08:03 UTC+2): "I would like to build a kind of mechanism/tool. Identifying existing information in the app that is stored by the current laws and circumstances. That way, the app could update this information faster, or when it is online."; and (08:10 UTC+2): "Have a look in all the systems, settings of the app, and make sure that we have a solid list. Maybe the activities code or names change too! Or registration, requirements, etc. Think how to structure this document, do online research, and check how it is usually done, on what, etc. Also, currently there is in the handbook and workbook the Review section. Check if it needs any changes, improvement, or could add any extra information."

Related: Research 26 (which level of each country sets each rule, and the rows compared), Questions 10 (the legal starts and suggestions), Questions 20 s13 (the Personal Survival Budget), Questions 18 (the channel fees), Research 3 (the lists and classifications), Research 4 (age limits by activity), Specifications 06-workbook ("The section: Review"), Specifications 07-settings.

## Contents

1. [How the research was done](#1-how-the-research-was-done)
2. [What the app holds today](#2-what-the-app-holds-today)
3. [How it is usually done](#3-how-it-is-usually-done)
4. [What TILES needs](#4-what-tiles-needs)
5. [The proposal: the figures register](#5-the-proposal-the-figures-register)
6. [The Review section](#6-the-review-section)
7. [The plan](#7-the-plan)
8. [Open for the owner](#8-open-for-the-owner)
9. [Sources](#9-sources)

## 1. How the research was done

**In the app.** Every engine module under `src/framework/engine/` and every data file under `src/data/` was searched for amounts, rates, thresholds, dates, editions and official links (`gov.uk`, `irs.gov`, `revenue.ie`, `canada.ca`, `business.gov.au`, `ird.govt.nz`, the state sites), and every Settings field that holds a rate. Each hit was read to see whether the figure is set by a law or standard (in the register) or is the app's own design value or the founder's answer (not in it).

**Online.** How rules-as-code projects store figures that change (OpenFisca, PolicyEngine), how a compliance "legal register" is kept (ISO 14001 practice), how the governments publish their yearly figures (gov.uk, HMRC), and where each industry classification stands (ONS, Companies House, Eurostat, CSO, the US Office of Management and Budget). Sources in section 9.

## 2. What the app holds today

Each row is a figure, list or rule that a law, a regulator or a standard sets. **Held for** is the level of the country the app holds it for (the levels are in Research 26, section 2). **Checked** is the date the app's value was last read from its official page; **Next known change** is a date already published.

### 2.1 Figures (amounts, rates, thresholds)

| # | Figure | Held for | Where it lives | Value held | Checked | Next known change |
|---|---|---|---|---|---|---|
| F1 | Consumption-tax registration threshold (VAT, GST, GST/HST) | GB, IE, CA, AU, NZ: one national value each | `legal/LegalFigures.ts` row `consumption-tax-threshold` | £90,000; €42,500 services / €85,000 goods; $30,000; $75,000; $60,000 | 2026-12-14 | none published |
| F2 | Company formation and yearly filing fees (Companies House, Corporations Canada, ASIC, NZ Companies Office, the CRO) | GB, IE, AU, NZ national; CA federal incorporation only | `legal/LegalFigures.ts` row `company-fees` (read by `LegalStarts.ts`: GB1, GB2, IE1, IE2, CA1, CA2, AU1, AU2, NZ1, NZ2) | GB £100 incorporation, £50 confirmation statement; IE €50 registration, €20 annual return in time (online; S.I. No. 329 of 2025); CA $200, $12; AU $636, $342; NZ $136.55, $57.20 | 2026-11-19 (AU from its 1 July 2026 values; IE 2026-12-29) | AU fees index each 1 July; IE when a new Fees Regulations is made |
| F3 | US state filing fees, fixed yearly taxes, statewide sales tax | each of the 50 states and DC | `legal/UsStates.ts` | per state | 2026-11-19 (`US_STATES_CHECKED`) | varies by state |
| F4 | Data protection fee (ICO) | UK | `legal/LegalFigures.ts` row `data-protection-fee` (read by `LegalSuggestions.ts`, GB13) | £52 smallest tier | 2026-12-26 | set by regulation |
| F5 | Deadlines in the legal starts (confirmation statement 12 months, Company Tax Return 12 months, Corporation Tax 9 months and 1 day, PSC changes 14 days, PAYE before first payday, RBO 5 months) | UK, IE |  `legal/LegalFigures.ts` rows `confirmation-statement`, `company-tax-deadlines`, `psc-change-days`, `paye-earliest` (GB) and `beneficial-owner-deadlines` (IE), read by `LegalStarts.ts`; the confirmation statement also by `KeyDates.ts`  | as text | 2026-12-26 | none published |
| F6 | Channel fees (commission, fixed fee, chargeback) of 93 payment providers and marketplaces | each provider, by country | `channels/ChannelFeeData.ts` | 60 rows checked, the rest not checked or not available | 2026-11-15 and 2026-11-17 (in each note) | providers change without notice |
| F7 | **Minimum wage by age** | GB (UK-wide), IE, AU, NZ national; CA federal and each of the 13 provinces and territories; US federal and each of the 50 states and DC | `legal/LegalFigures.ts` rows `minimum-wage` | GB £12.71 / £10.85 / £8.00 / apprentice £8.00; IE €14.15 (19: 90%, 18: 80%, under 18: 70%); NZ $23.95, starting-out $19.16; AU $26.44 (from 1 July 2026); CA federal $18.15 and each province's; US federal $7.25 (youth $4.25: under 20, the first 90 calendar days, where the state sets no more; read 2026-12-27) and each state's | 2026-12-14 | GB £13.21 / £11.27 / £8.31 from 1 April 2027; IE €14.94 from 1 January 2027; PE $17.60 from 1 April 2027; Michigan $15.00 from 1 January 2027 |
| F8 | Default useful lives of assets | AU and US each their own table; GB, IE, CA and NZ the US table as a guide | `UsefulLifeReferences.ts` | ATO effective lives (Determination 2025), IRS class lives (Publication 946, Table B-1) | 2026-12-28 | when the ATO or the IRS revises its table |
| F9 | Contingency fund ranges, demand benchmarks (conversion rates and the like) | all | `GlobalSettings.ts` comments, `DemandCapacity.ts` | e.g. 10 to 20%, 6.6% | in `Sources.ts` | statistics, not law |
| F10 | Universal Credit standard allowance and child amounts, a month (the floor of the Personal Survival Budget) | UK | `legal/LegalFigures.ts` rows `uc-standard-allowance`, `uc-child-amounts` | single under 25 £338.58, 25 and over £424.90; couple both under 25 £528.34, either 25 and over £666.97 | 2026-12-14 | each April |
| F11 | The least to live on outside the UK (the survival budget's floor, Questions 20 s18) | IE, AU, NZ, US national; CA none | `legal/LegalFigures.ts` rows `living-least` and `child-least` | IE Jobseeker's Allowance €254 a week (couple €422.60), Child Support €58 under 12 / €78 12+; AU JobSeeker $824.90 a fortnight (couple $1,510.20), FTB A $227.36 / $295.82; NZ Jobseeker Support after tax $372.55 a week (couple $633.94), Family Tax Credit $151.91 / $123.78; US IRS National Standards $867 (1) to $2,176 (4), $397 each more | 2026-12-14 | IE January, AU March and September, NZ April, US yearly |
| F12 | Consumption-tax standard rate (VAT, GST, HST); a marketplace's fee carries it for a business not registered (`feeTaxFactor`), at the rate of the province where the business works (`legal/PlaceOfWork.ts`) | GB, IE, AU, NZ national; CA the 5% GST, and the HST of each of the 5 HST provinces | `legal/LegalFigures.ts` rows `consumption-tax-rate`, read with `figureWhere` | 20%; 23%; 5%; 10%; 15%; HST: NB 15%, NL 15%, NS 14% (from 1 April 2025), ON 13%, PE 15% | 2026-12-14; the HST rows 2026-12-27 | none published |
| F12a | The province's own sales tax beside the 5% GST (PST, RST, QST), in the legal suggestion "CA-PST" for a business working there | CA: BC, MB, SK, QC | `legal/LegalFigures.ts` rows `provincial-sales-tax` | BC 7%, MB 7%, SK 6%, QC 9.975% (the CRA's GST/HST calculator and rates page) | 2026-12-27 | none published |
| F13 | The least paid leave a year (a Staff card's Time Off never goes under it) | GB, IE, AU, NZ national; US federal (none); CA by province and territory (rows "CA-AB" to "CA-YT", 2026-12-27), Ontario's for a business with no province | `legal/LegalFigures.ts` rows `annual-leave-least` | GB 5.6 weeks; IE 4; US 0; CA 2 (3 after five years in ON, AB, BC, MB, PE, NU, from the sixth year in NT, after three in QC, eight in NB and NS, 15 in NL, never in YT), SK 3 (4 after ten years); AU 4; NZ 4 (after 12 months) | 2026-12-15, by place 2026-12-27 | NZ: the Employment Leave Act 2026 replaces the Holidays Act 2003 on 6 August 2028 (Employment New Zealand, read 2026-12-26) |
| F14 | The week overtime starts after, its day and its rate | US federal, with California, Alaska, Colorado and Nevada by day; CA by province and territory (the country's row is Ontario's); GB, IE, AU, NZ set none in law | `legal/LegalFigures.ts` rows `overtime-week`, read where the business works (`overtimeRuleOf`): the Staff card prices the week, the Taskbook the days | US 40 hours, 1.5 times; California past 8 a day and double past 12, Alaska past 8 a day from 4 employees, Colorado past 12 a day, Nevada past 8 a day under $18.00 an hour. CA: Ontario, New Brunswick and Prince Edward Island 44; Nova Scotia 48; Quebec and Newfoundland and Labrador 40; Alberta 8 a day or 44; British Columbia 8 a day or 40, double past 12; Manitoba, Saskatchewan and the territories 8 a day or 40. New Brunswick and Newfoundland and Labrador pay 1.5 times the minimum wage | 2026-12-27 | none published |
| F15 | Breaks in a working day (placed by the Taskbook) | GB, IE, AU, NZ national; the 21 US states that set one (federal none); each province and territory (Ontario's where none is chosen) | `legal/BreakRules.ts` `breakRuleOf`, `leastBreak`; every rule in Research 27 s5 | GB 20 minutes over 6 hours; IE 15 over 4.5 hours, 30 over 6; AU 30 over 5 (most modern awards); NZ 10 paid from 2 hours, 30 over 4, 10 paid over 6 and from 10; each state's and province's in Research 27 s5.2 and s5.3 | 2026-12-26 | — |
| F16 | Pay for a public holiday worked | CA Ontario's, for every province; NZ national |  `legal/LegalFigures.ts` row `holiday-premium` (CA, NZ), read by `financial/taskbookCosts.ts`  | 1.5 times the regular rate | 2026-12-26 | NZ: the Employment Leave Act 2026 from 6 August 2028 |
| F17 | Employers' liability insurance, least cover | UK, from Great Britain's guide (HSE40); Northern Ireland's GB11 cites HSENI's page, the same £5 million | `legal/LegalFigures.ts` row `employers-liability-cover` (read by `LegalSuggestions.ts`, GB11) | £5 million | 2026-12-26 | — |
| F18 | Small business rate relief, for the nation where the premises are (`legal/PlaceOfWork.ts`) | UK by nation: England (`GB`), Wales, Scotland, Northern Ireland | `legal/LegalFigures.ts` rows `rate-relief` (read by `LegalSuggestions.ts`, GB17) | England nothing to pay up to a rateable value of £12,000, tapering to £15,000; Wales £6,000 tapering to £12,000; Scotland's Small Business Bonus Scheme £12,000, tapering to 25% off at £15,000 and to nothing at £20,000; Northern Ireland 50% off at a net annual value up to £2,000, 25% to £5,000, 20% to £15,000 | 2026-12-26; the nations 2026-12-27 | each April |
| F18b | Australia's Privacy Act, small business line (AU-privacy) | AU | `legal/LegalFigures.ts` row `privacy-turnover` | $3 million annual turnover | 2026-12-27 | — |
| F19 | Hallmarking weights | GB, IE |  `legal/LegalFigures.ts` row `hallmark-weights` (GB, IE), read by `LegalSuggestions.ts` (GB-hallmark, IE-hallmark)  | GB gold over 1 g, silver over 7.78 g, platinum over 0.5 g, palladium over 1 g; IE every item | 2026-12-26 | — |
| F20 | The right to cancel a sale made at a distance | GB, IE |  `legal/LegalFigures.ts` row `cancel-days` (GB, IE), read by `LegalSuggestions.ts` (`-cancel-digital`, `-cancel-service`)  | 14 days | 2026-12-26 | — |
| F21 | Product safety dates | US (the CPSC's small batch registration, each 1 January); GB (importer details on the packaging of a toy or protective equipment from the EEA) |  `KeyDates.ts`; GB's last day is the `legal/LegalFigures.ts` row `importer-details-until`  | each 1 January; until 31 December 2027 | 2026-12-26 | GB 31 December 2027 |
| F22 | The salary level for the overtime exemption (a Staff card's Pay "i") | US federal | `legal/LegalFigures.ts` row `salary-level` | $684 a week ($35,568 a year) | 2026-12-27 | none published |
| F23 | The employer's own tax on pay | GB, IE, US, CA national, and Quebec's own row `CA-QC`: QPP, QPIP and the Health Services Fund (US state unemployment tax and Australian payroll tax hang on the state's rate or a payroll line, so the Pay "i" names them: `legal/EmployerPlaceNotes.ts`) | `legal/LegalFigures.ts` rows `employer-tax`, read by `financial/EmployerCosts.ts` | GB 15% above £5,000 a year, Employment Allowance £10,500; IE PRSI 9.15% up to €552 a week, 11.40% above (from 1 October 2026); US Social Security 6.2% to $184,500 (2026) and $192,300 (2027), Medicare 1.45%, FUTA 0.6% on $7,000; CA CPP 5.95% (2026) and 5.75% (2027) above $3,500 to the YMPE $74,600 / $76,700, CPP2 4% to $85,000 / $87,400, EI 1.4 times 1.63% / 1.64% to $68,900 / $70,800 | 2026-12-27 | GB new rates each 6 April; IE each 1 October; US, CA each 1 January |
| F24 | The employer's pension duty | GB, IE, AU, NZ national | `legal/LegalFigures.ts` rows `employer-pension`, read by `financial/EmployerCosts.ts` | GB 3% of £6,240 to £50,270 from £10,000 a year; IE 1.5% to €80,000 from €20,000 (3% 2029, 4.5% 2032, 6% 2035); AU 12% to $270,830 (2026-27); NZ 3.5% | 2026-12-27 | IE 3% from 1 January 2029 |
| F25 | New Zealand's ACC work levy | NZ national | `legal/LegalFigures.ts` row `acc-work-levy` and `src/data/levies/nz-acc-work-levy-2026-27.json` (537 classification units, 2,804 BIC codes), read by `financial/EmployerCosts.ts` | The main BIC code's unit rate (for example CU 24231 $0.05, CU 21110 $3.40) plus Working Safer $0.08, per $100 of a person's liable earnings up to $156,641, excluding GST | 2026-12-27 | the 2027/28 rates from 1 April 2027 (ACC's site refuses a machine: a person uploads the new guidebook) |
| F26 | Holiday pay on hours that change | GB, IE, NZ national; CA by province and territory, Ontario's for a business with no province | `legal/LegalFigures.ts` rows `holiday-pay-rate`, read by `financial/EmployerCosts.ts` (rules `holiday`, and `vacation` for Canada) and `financial/parentalLeave.ts` (the Leave "i") | GB 12.07% of pay (irregular hours and part-year workers, leave years from 1 April 2024); IE 8% of hours worked, at most 4 working weeks; NZ 8% pay-as-you-go (irregular work, or a genuine fixed term under 12 months); CA 4% of gross pay (6% once the vacation is three weeks), SK 3/52 (5.77%, 4/52 after ten years), YT 4% at every length | 2026-12-27 | none announced; the same provincial and territorial vacation pages for Canada's vacation pay, Saskatchewan's *Calculating and paying vacation pay* for 3/52 (read 2026-12-27) |
| F27 | Statutory Maternity Pay | GB national | `legal/LegalFigures.ts` row `maternity-pay`, read by `financial/parentalLeave.ts` | 90% of average weekly earnings for 6 weeks, then £194.32 or 90% if lower, to 39 weeks; 92% claimed back, 109% under Small Employers' Relief (Class 1 NI £45,000 or less) | 2026-12-27 | the April 2027 flat rate |
| F28 | Owners' own contributions | GB, US national; CA from `employer-tax` | `legal/LegalFigures.ts` rows `self-employed-contributions`, read by `financial/ownContributions.ts` | GB Class 4 6% of profits £12,570 to £50,270, 2% above; US 92.35% of net earnings once $400 or more, 12.4% up to the wage base and 2.9% on all; CA both halves of CPP (11.9% in 2026) and CPP2 (8%) | 2026-12-27 | GB 6 April 2027; US wage base each October; CA each November |
| F29 | The law's working week | GB, IE, AU, NZ national; CA-NT, CA-NU | rows `weekly-hours`, read by `legal/workingWeek.ts` | IE 48 average over 4 months (hard); NT and NU 60 a week, 10 a day (hard); GB 48 average over 17 weeks, opt-out; AU 38 plus reasonable additional hours; NZ 40 unless agreed | 2026-12-27 | none announced |
| F30 | Paid sick leave | GB, IE, AU, NZ national; 19 US states and CA-BC, CA-QC by place | rows `sick-pay`, read by `legal/workingWeek.ts` ("i" only) | GB SSP up to £123.25 a week, 28 weeks; IE 5 certified days at 70%, at most €110 a day, after 13 weeks; AU 10 days (full-time, casuals none); NZ 10 days after 6 months, up to 20 carried; by state the most hours a year and the hours that earn one (AK 56 per 30, AZ 40/30, CA 40/30, CO 48/30, CT 40/30, IL 40/40, MA 40/30, MD 40/30, ME 40/40, MI 72/30, MN 48/30, NE 56/30, NJ 40/30, NM 64/30, NV 40/52, NY 56/30, OR 40/30, RI 40/35, VT 40/52, WA 1 per 40 with no yearly limit); BC 5 paid days; QC 2 paid days | 2026-12-27 | GB April 2027; IE each January; by place: each state's own labour department page or statute for Alaska, Arizona, California, Colorado, Connecticut, Illinois, Maine, Maryland, Massachusetts, Michigan, Minnesota, Nebraska, Nevada, New Jersey, New Mexico (11.1.6 NMAC), New York, Oregon, Rhode Island, Vermont and Washington; British Columbia's *Paid sick leave*; CNESST's *Non-work-related accident or illness* (all read 2026-12-27) |
| F31 | Installing and first use of a machine, by connection (extraction examination every 14 months and records 5 years; pressure over 0.5 bar, air receivers every 26 months, under 250 bar litres excluded, California tanks over 1.5 cubic feet, Ontario vessels of 42.5 litres or less exempt; water fittings notice for pumps over 12 litres a minute, 10 working days; lifting examined every 6 or 12 months; IE first-use inspection records 5 years) | GB, IE national; US federal (OSHA) with California, New York City and Pierce County as examples; CA Ontario and Toronto; AU Queensland and Sydney; NZ national with Auckland | `legal/MachineInstallation.ts` (the Unit's "i" of a Production activity, by the Organisation's activity codes; "i" only) | as listed | 2026-12-27 | none published |
| F32 | Tax losses carried forward | GB, IE, US, CA, AU, NZ national | `financial/taxLosses.ts` (`lossReliefCap`, `lossPool`), read by `FinancialForecast.ts` (Questions 20 s31.6) | a loss reduces later profits until used in all six; US at most 80% of a year's taxable income (losses from 2018 on); CA 20 years forward (longer than any plan); AU and NZ while the same-owners or same-business test is met (taken as met) | 2026-12-28 | none announced |
| F33 | The Start Up Loan's interest rate, fixed for the loan's life at the rate on the day it is applied for (a loan card's scheme terms) | UK | `legal/LegalFigures.ts` row `start-up-loan-rate`, read by `financial/fundingSchemes.ts` (`loanConditions`, Questions 20 s27.1) | 6% from the scheme's start in 2012; 7.5% for applications from 6 April 2026 (loans already made keep their rate) | 2026-12-28 | none announced |
| F34 | Consumption-tax registration deadline, once the threshold (F1) is passed | GB, IE, CA, AU, NZ national | `legal/LegalSuggestions.ts` (`registrationDueDay`, `consumptionTaxDay`), read by the VAT card's box and the Review (plan P6) | GB within 30 days of the end of the month the 12-month turnover passes it (effective the first day of the second month after); IE within 30 days of the sale that passes it; CA within 29 days of the effective date: past $30,000 in one quarter from that sale, else from the end of the month after the quarter; AU within 21 days; NZ within 21 days of becoming liable | 2026-12-28 | none published |
| F35 | How long the business records are kept | GB (a company, a sole trader or partner), IE, US, CA, AU (every business, a company), NZ national | `legal/LegalFigures.ts` rows `records-years` and `records-years-self`, read by the Bookkeeping card's "i" (`channels/bookkeeping.ts`) | GB company 6 years from the end of the financial year, GB sole trader or partner at least 5 years after the 31 January deadline; IE 6; US 3 as the rule; CA 6; AU 5, a company 7 (ASIC, named by the ATO); NZ 7 | 2027-01-02 | none published |
| F36 | The days the returns are due | GB (VAT Return, annual accounts, Self Assessment), IE (VAT3, CT1, Form 11), US (Forms 1120, 1120-S, 1065, 1040), CA (GST/HST annual filer, T2, T1 self-employed), AU (BAS, company and individual returns), NZ (GST, IR4, IR3) national | `legal/LegalFigures.ts` rows `vat-return-days`, `accounts-deadline`, `company-return-day`, `s-corporation-return-day`, `partnership-return-day`, `individual-return-day` (with `company-tax-deadlines`, F5), read by `legal/returnDays.ts` for the duty cards' boxes, their Type "i" and Key dates | GB VAT 1 month and 7 days after each 3-month period, accounts 9 months after the year end (the first 21 months after registering), Self Assessment 31 January after the 5 April tax year; IE VAT the 19th of the month after each 2-month period (the 23rd on ROS), CT1 the 23rd day of the ninth month after the year end, Form 11 31 October; US 1120 the 15th day of the 4th month after the year end, 1120-S and 1065 the 15th day of the 3rd month, 1040 15 April; CA GST/HST annual filer 3 months after the year end (15 June for an individual with a 31 December year end), T2 6 months, T1 self-employed 15 June; AU BAS 28 October, 28 February, 28 April, 28 July, a company lodging itself 28 February after a 30 June year end, an individual 31 October; NZ GST the 28th of the month after the period (7 May, 15 January for the periods to 31 March and 30 November), IR4 and IR3 7 July for a 31 March balance date | 2027-01-02 | none published |
| F37 | Making Tax Digital for Income Tax, the qualifying income line | GB national | `legal/LegalFigures.ts` row `mtd-income-tax`, read by the Review's line (`legal/LegalSuggestions.ts`, `makingTaxDigitalOf`) | over £50,000 in 2024 to 2025 (used from 6 April 2026), over £30,000 in 2025 to 2026 (from 6 April 2027), over £20,000 in 2026 to 2027 (from 6 April 2028) | 2027-01-02 | the £20,000 line is set for 2026 to 2027, later years not yet published |

**Not held as figures** (the founder types them, so no figure of the app can go out of date): income tax or corporate rate (`FinancialPlanSettings.tsx`, "Tax rate (%)"), loan interest (Funding card), the Personal Survival Budget's own amounts (Questions 20 s13). The personal allowance and the SEIS/EIS limits are **not in the app**; the Start Up Loans rate entered the register as F33 on 2026-12-28, when the loan card's scheme terms came to use it (Questions 20 s27.1). The others enter it only when a card or check uses them (section 5.6).

### 2.2 Lists, editions and rules held as text

| # | List | Held for | Where it lives | Edition held | Newer edition | What it means for the app |
|---|---|---|---|---|---|---|
| L1 | UK SIC (activity codes) | UK | `src/data/classifications/uk-sic-2007.json` | UK SIC 2007 with Companies House's condensed list | **UK SIC 2026**, published by the ONS, effective 14 April 2026; earliest planned statistical use is the 2031 Blue Book | Companies House still uses SIC 2007: "no final framework has yet been agreed or implemented", and a change "would require legislative change" (Companies House blog, reply of 10 June 2026). **Keep 2007** until Companies House moves |
| L2 | NACE (Ireland) | IE | `ie-nace-rev2.json` | NACE Rev. 2 | **NACE Rev. 2.1** (Regulation (EU) 2023/137), for European statistics from 1 January 2025; the CSO publishes on it from January 2026 | Irish companies still state the code named in the Companies Act 2014; watch the CRO |
| L3 | ISIC (other countries) | every other country | `isic-rev4.json` | Rev. 4 | **ISIC Rev. 5** (UN Statistical Commission, 2023) | Default list only; move when the six-country work allows |
| L4 | NAICS (US, Canada) | US, CA | `us-naics-2022.json`, `ca-naics-2022.json` | 2022 | **NAICS 2027** proposed (Federal Register, 13 July 2026), for data from 1 January 2027 once OMB adopts it; NAICS Canada 2027 in revision | Add the 2027 edition when final; keep old codes readable |
| L5 | ANZSIC (Australia), BIC (NZ) | AU, NZ | `au-anzsic-2006.json`, `nz-bic-2022.json` | 2006 Rev. 2.0; BIC 2022 (valid 1 April 2022 to 1 April 2023, later changes not obtained) | BIC is updated yearly | Obtain the current BIC list |
| L6 | Legal forms by country | each country; the US by state and CA by registrar for the registration authority | `legal/LegalEntityJurisdictions.ts` | as written | none known | Changes with company law |
| L7 | Registrations, requirements and their triggers (VAT, PAYE, ICO, food business, UKCA, music licence, business rates, HSE, professional bodies, RBO, PSC) | each country | `legal/LegalStarts.ts`, `legal/LegalSuggestions.ts`, `legal/LegalFacts.ts` (by activity code prefixes) | as written, codes on SIC 2007 / NACE Rev. 2 / NAICS 2022 / ANZSIC 2006 | — | The code prefixes move with L1 to L5 |
| L8 | Age limits by activity | — | Research 4 (designed, not built) | — | — | Enters the register when built |
| L9 | Currencies by country | each country | `financial/Currencies.ts`, `LegalEntityJurisdictions.ts` | ISO 4217 | — | Rarely changes |
| L10 | Public holidays | GB by nation (England & Wales, Scotland, Northern Ireland); IE; US federal; CA federal and each of the 13 provinces and territories; AU each of the 8 states and territories and 11 Queensland show areas; NZ national and 12 anniversary regions | `legal/PublicHolidays.ts` | each list as its official page gives it | — | Read 2026-12-16; each list reviewed every 1 November by the nightly check (section 5.4) |
| L11 | Product safety (with Northern Ireland's line, GB-NI-goods: the EU's rules under the Windsor Framework): 10 kinds of product (toys, children's products, electrical, cosmetics, protective equipment, textiles, furniture, chemicals, food contact, jewellery) and 10 product lines (blind cords, furniture tipping, nightwear, drawstrings, cribs, bicycles and others), each with its rule and source by country | each country; GB as Great Britain | `legal/ProductSafety.ts`, `legal/OfferingSafety.ts` | as written | — | Each line cites a government or regulator page (section 2.4) |
| L12 | The official test of employee or in business | each country | `capability/partnerGroups.ts` (sources in `Sources.ts`) | the page of each country | — | Dated in `Sources.ts` |
| L13 | Checks for working with children | GB by nation (an enhanced DBS check in England & Wales, the PVG scheme in Scotland, AccessNI in Northern Ireland); IE Garda vetting; AU the check of the state or territory | `legal/LegalSuggestions.ts` (`-children-checks`) | as written | — | The nation is read from the postcode; each check cites its government page (section 2.4) |
| L14 | Children online | GB the ICO's Children's code; IE the DPC's Fundamentals; US COPPA (under 13); AU the Children's Online Privacy Code from 10 December 2027 | `legal/LegalSuggestions.ts` (`-children-online`) | as written | AU code from 10 December 2027 | Each line cites its regulator's page (section 2.4) |
| L15 | Shop trading hours | GB by nation; IE, NZ national; US as a pointer to the state and city; CA Ontario's; AU as a pointer to the state | `capability/openingHours.ts` `shopHoursLaw` (the Opening Hours' "i") | as written | — | Each law in Research 27 s6 |
| L16 | Who sets the most people a space holds | GB, IE, NZ the fire risk assessment; US the posted occupant load; CA the room's design number; AU the state's rules | `legal/RoomCapacity.ts` (the "i" beside a class's Max) | as written | — | Each law in Research 27 s6 |
| L17 | Statements of law behind an "i" (who pays tax on profit; what an employer pays on top of pay) | one national page each | `legal/LawSources.ts` | the page of each country | — | Dated in `Sources.ts` |
| L18 | Zero rates and digital VAT abroad | GB (children's clothing and shoes, books, e-publications; the One Stop Shop for digital sales to the EU); IE (children's clothing and shoes; the Union One Stop Shop past €10,000 a year of sales to people in other EU countries) | `legal/LegalSuggestions.ts` (`-zero-rate`, `GB-e-publications`, `-digital-vat`) | as written | — | Each line cites HMRC's or Revenue's page (section 2.4) |
| L19 | The year's periods | GB, IE, US, CA, AU, NZ: gift and sale weeks, school terms (NZ), filing deadlines, budget year ends, festivals with the census share of each religion; the was-price rules of GB and IE | `legal/YearPeriods.ts` | each rule as its source gives it; festival and term dates for 2027 and 2028 | Festival dates and school terms are set each year | Read 2026-12-29 to 2027-01-02; reviewed every 1 December by the nightly check (`yearPeriodsDue`). Names the periods in the months line's "i" under Expected Sales (Questions 18 s3, M1) |

**In the register:** L1 to L5 are the `activity-codes` rows, one per country and a "default" row for ISIC. Each holds the edition the registry uses, with the newer edition and its status as the note, and is read again every 6 months, so the nightly check opens an issue twice a year to look for a move (Companies House to UK SIC 2026, the CRO to NACE Rev. 2.1, NAICS 2027 once adopted, a newer BIC list). A test fails when a list in `src/data/classifications` and its row name different editions. The Review's Figures in force shows the Organisation's edition (R5).

### 2.3 The sources and their dates

`Sources.ts` holds 158 references, each with a `checked` date (every part that uses them: section 2.5). Three kinds of row carry dates of their own:

- **In the register, with a checked date and a review rhythm**: F1, F2, F7, F10 to F14 and L1 to L5 (`LegalFigures.ts`), and the holiday lists L10 (`PublicHolidays.ts`). The nightly check lists every one whose review has passed (section 5.4).
- **With a checked date of their own form**: F3 (`US_STATES_CHECKED`), F6 (in each note).
- **Written as text in the line that uses it**: F4, F5, F15 to F21 and L11, L13 to L16, L18. Each was read against its official page on 2026-12-26 (section 2.4); none is reviewed by the nightly check yet.

### 2.4 The official page behind each row

Every row rests on the government's or regulator's own page. The pages of the figures held as text were opened on 26 December 2026 and each value matched; the laws behind every row are in Research 27 s6. Section 3's sources (OpenFisca, PolicyEngine, NQA) show how other projects keep such a register; no figure rests on them.

| # | Official page |
|---|---|
| F1 | HMRC, Revenue, the CRA, the ATO, Inland Revenue (cited in `LegalFigures.ts`); the acts in Research 27 s6 |
| F2 | Companies House, Corporations Canada, ASIC, the NZ Companies Office, the Companies Act 2014 (Fees) Regulations 2025 on the Irish Statute Book (cited in `LegalFigures.ts`) |
| F3 | Each state's secretary of state and revenue department (`UsStates.ts`) |
| F4 | ICO, *Data protection fee FAQs* (£52 to £3,763), and GOV.UK, *Data protection fee regime: government response* (tier 1 £52) |
| F5 | GOV.UK, *Company Tax Returns* (file in 12 months, pay in 9 months and 1 day); *People with significant control* (14 days); *Register as an employer* (before the first payday); Companies House, *Confirmation statement* (each 12 months, 14 days to file); RBO, *FAQs* (5 months, S.I. 110/2019 reg.20(2)) |
| F6 | Each provider's own fee page: a commercial price, not law, so a provider's page is the only source |
| F7 | GOV.UK, the WRC, the DOL and each state's labour office, Canada and each province, the Fair Work Commission, Employment New Zealand (`LegalFigures.ts`) |
| F8 | ATO, *Income Tax (Effective Life of Depreciating Assets) Determination 2025*, Schedule 2 Tables A and B (Federal Register of Legislation, F2025L01097); IRS, *Publication 946*, Table B-1, Class Life column. The UK, Ireland and Canada publish no useful lives (their capital allowances, wear and tear and capital cost allowance rates measure tax relief, not wear), so they take the IRS lives as a guide, said in the "i" (owner, 2026-12-28 11:24 UTC+2, "C - Go on"; the coordinator's pick, 11:39 UTC+2). New Zealand's Inland Revenue table (IR265) was not reachable on 2026-12-28, so New Zealand takes the same guide until it is read. Before 2026-12-28 every country took the Texas DFPS schedule. |
| F9 | Statistics (`Sources.ts`), not law |
| F10, F11 | GOV.UK (Universal Credit), gov.ie, Services Australia, Work and Income, the IRS (`LegalFigures.ts`) |
| F12 | HMRC, Revenue, the CRA, the ATO, Inland Revenue |
| F13, F14 | GOV.UK, the WRC, the DOL, Ontario, Fair Work, Employment New Zealand; the NZ Employment Leave Act 2026 on Employment New Zealand |; by place: the overtime pages of Alberta, British Columbia, Manitoba, New Brunswick, Newfoundland and Labrador (Labour Standards Regulations ss.5 and 9), Nova Scotia, Prince Edward Island, Quebec (CNESST), Saskatchewan, the Northwest Territories, Nunavut (Labour Standards Act ss.4 and 11) and Yukon, and California's DIR, Alaska's Wage and Hour Act, Colorado's COMPS Order #40 and Nevada's daily overtime bulletin of 1 July 2026 (all read 2026-12-27); vacation by place: the vacation pages of Alberta, British Columbia, Manitoba, New Brunswick, Newfoundland and Labrador (Your Rights at Work), Nova Scotia, Prince Edward Island, Quebec (CNESST), Saskatchewan, the Northwest Territories, Nunavut (Labour Standards Act s.16) and Yukon (all read 2026-12-27) |
| F15 | Research 27 s5: each country's, state's and province's own page |
| F16 | Ontario, *Your guide to the ESA: public holidays* (1.5 times); Employment New Zealand, *Public holiday pay* (time and a half) |
| F17 | HSE, *Employers' liability insurance (HSE40)* (£5 million); HSENI for Northern Ireland |
| F18 | GOV.UK, *Small business rate relief* (England); Business Wales, *Small business rates relief*; mygov.scot, *Reliefs you may be able to get*; the Rates (Small Business Hereditament Relief) Regulations (Northern Ireland) 2010, reg. 3 |
| F18b | OAIC, *Small business* |
| F19 | GOV.UK, *Hallmarking is the law* (gold 1 g, silver 7.78 g, platinum 0.5 g, palladium 1 g); the Hallmarking Act 1981 (IE) |
| F20 | legislation.gov.uk, Consumer Contracts Regulations 2013 reg.30 (14 days); Ireland's Consumer Rights Act 2022 |
| F21 | CPSC, *Small batch manufacturers* (registration for each calendar year); GOV.UK, *Toys (Safety) Regulations 2011: Great Britain* (importer details from the EEA until 31 December 2027) |
| F22 | U.S. Department of Labor, *Earnings thresholds for the Executive, Administrative, and Professional exemption* (read 2026-12-27); youth wage: *Fact Sheet #32* |
| F23 | GOV.UK, *Rates and thresholds for employers 2026 to 2027*; Department of Social Protection, *PRSI 2026 Contribution Rates and User Guide* and the Advance Notice from 1 October 2026; SSA, *Contribution and benefit base*; IRS, *Topic no. 759*; CRA, *CPP contribution rates, maximums and exemptions*, *CPP2 rates and maximums*, *EI premium rates and maximums* (all read 2026-12-27) |; Quebec: Revenu Québec, *Principal changes for 2026* and *Principal changes for 2027* (read 2026-12-27)
| F24 | GOV.UK, *Workplace pensions: what you, your employer and the government pay* and *Joining a workplace pension*; The Pensions Regulator, *Directors and automatic enrolment*; Department of Social Protection, *Auto-enrolment retirement savings system for employers* and *MyFutureFund Contributions*; ATO, *Super guarantee*; Inland Revenue, *Changes to the KiwiSaver contribution rate* (all read 2026-12-27) |
| F25 | ACC (2026) *Levy Guidebook 2026/27: your guide to 2026/27 levy rates and classification units*, levy rates table, column 6, effective 1 April 2026 to 31 March 2027 (copy uploaded by the owner, 27 December 2026); Inland Revenue (2026) *IR335 Employer's guide*, September 2026, maximum liable earnings $156,641 (accessed 27 December 2026). |
| F26 | Department for Business and Trade (2024) *Holiday pay and entitlement reforms from 1 January 2024*, GOV.UK, s6.2; Workplace Relations Commission (2026) *Annual Leave*; Employment New Zealand (2026) *Pay-as-you-go annual holiday payments* (all accessed 27 December 2026). |
| F27 | HM Revenue & Customs (2026) *Statutory Maternity Pay and Leave: employer guide*, Pay, and *Recover statutory payments*, GOV.UK (accessed 27 December 2026). Who pays elsewhere: Department of Social Protection, *Maternity Benefit*; Government of Canada, *EI maternity and parental benefits*; Fair Work Ombudsman, *Payment during parental leave*; Inland Revenue, *Paid parental leave* (accessed 27 December 2026). |
| F28 | HM Revenue & Customs (2026) *Self-employed National Insurance rates*, GOV.UK; Internal Revenue Service (2026) *Topic no. 554, Self-employment tax*; Canada Revenue Agency (2026) *CPP contribution rates, maximums and exemptions* (accessed 27 December 2026). |
| F29 | Department for Business and Trade (2026) *Maximum weekly working hours*, GOV.UK; Workplace Relations Commission (2026) *Hours and wages*; Government of the Northwest Territories (2026) *Employment standards fact sheet*; Government of Nunavut (2025) *Labour Standards Act*, consolidation, s. 5; Fair Work Ombudsman (2026) *Maximum weekly hours fact sheet*; Employment New Zealand (2026) *Hours of work* (accessed 27 December 2026). |
| F30 | Department for Work and Pensions (2026) *Statutory Sick Pay (SSP)*, GOV.UK; Workplace Relations Commission (2026) *Sick leave*; Fair Work Ombudsman (2026) *Sick and carer's leave*; Employment New Zealand (2026) *Sick leave entitlements* (accessed 27 December 2026). |
| F31 | Health and Safety Executive (n.d.) *LEV: frequently asked questions*, *Pressure Systems Safety Regulations 2000*, *Thorough examinations and inspections of lifting equipment*, *Inspection of work equipment*; Health and Safety Authority (2021) *Local exhaust ventilation (LEV) guidance*; S.I. 299/2007 reg. 30 and Sch. 1; Water Supply (Water Fittings) Regulations 1999 reg. 5; Water Industry Act 1991 s118; OSHA 1910.147, 1910.179 and the wood dust eTool; Cal/OSHA *Pressure vessels*; TSSA *Boilers and pressure vessels FAQs*; Government of Ontario *Pre-start health and safety reviews*; Business Queensland (2019) *Plant requiring registration*; WorkSafe Queensland *LEV*; Safe Work Australia (2016) *Managing the risks of plant*; WorkSafe New Zealand *LEV quick guide* and *Safe use of machinery*; NZ PECPR Regulations 1999 (accessed 27 December 2026); all in `Sources.ts`. |
| L1 to L5 | GOV.UK (Companies House and the ONS), the CSO and Eurostat, the UN Statistics Division, the US Census Bureau and Statistics Canada, the ABS, and the NZ Business Industry Classification on business.govt.nz |
| L6 | Each country's registrar (`LegalEntityJurisdictions.ts`) |
| L7 | Each registration's government page (`LegalStarts.ts`, `LegalSuggestions.ts`) |
| L9 | ISO 4217 |
| L10 | Each country's, nation's, state's and province's holiday page (`PublicHolidays.ts`) |
| L11 | GOV.UK (OPSS), the CCPC, the CPSC, Health Canada, the ACCC, the Commerce Commission (`ProductSafety.ts`, `OfferingSafety.ts`) |
| L12 | HMRC, Revenue, the IRS and DOL, the CRA, the ATO and Fair Work, Inland Revenue (`Sources.ts`) |
| L13 | GOV.UK (DBS), Disclosure Scotland, AccessNI on nidirect, the National Vetting Bureau Act 2012, the ACIC |
| L14 | ICO, *Children's code*; DPC, *Fundamentals*; the Federal Register, *COPPA Rule*; OAIC, *Children's Online Privacy Code* |
| L15, L16 | The acts and regulations in Research 27 s6 |
| L19 | HMRC, Revenue, the IRS, the CRA, the ATO and Inland Revenue (filing deadlines and year ends); the ONS, CSO, StatCan, ABS and Stats NZ censuses (religion shares); the New Zealand Gazette (school terms); Toronto Metropolitan University's calendar of observances (festival dates); the CMA and the CCPC (was-prices) (`YearPeriods.ts`) |
| L17 | One national page each (`LawSources.ts`, dated in `Sources.ts`) |
| L18 | HMRC, VAT Notices 714 and 701/10, *Zero rate for e-publications*, *Digital services to private consumers*; Revenue, *Clothing* and *VAT One Stop Shop* |
| F32 | HMRC, *Carry forward Corporation Tax losses* and BIM85060; Revenue, *Trading losses*; IRS, *Update to 2021 Pub. 536*; CRA, *Line 25200*; ATO, *How to claim a tax loss*; IRD, *Carrying company losses forward* |
| F33 | Start Up Loans (2026) *Interest rate & eligibility changes from 6th April 26*, British Business Bank (opened 28 December 2026) |
| F34 | HM Revenue & Customs (2026) *Register for VAT*, GOV.UK; Revenue (2026) *VAT thresholds*; Canada Revenue Agency (2026) *When to register for and start charging the GST/HST*; Australian Taxation Office (2026) *Registering for GST*; Inland Revenue (2018) *SPS 18/03: Effective date of GST registrations*, and Goods and Services Tax Act 1985 s 51(2) (accessed 28 December 2026). |
| F35 | Government Digital Service (2026) *Running a limited company: company and accounting records* and *Business records if you're self-employed: how long to keep your records*, GOV.UK; Revenue (2026) *How long do you keep records for?*; Internal Revenue Service (2026) *How long should I keep records?*; Canada Revenue Agency (2026) *Where to keep your records, for how long*; Australian Taxation Office (2026) *Overview of record-keeping rules for business*; Inland Revenue (2026) *Record keeping* (accessed 31 December 2026 to 2 January 2027); all in `Sources.ts`. |
| F36 | Government Digital Service (2026) *Sending a VAT Return: when to do a VAT Return*, *Self Assessment tax returns: deadlines* and *Accounts and tax returns for private limited companies*, GOV.UK; Revenue (2026) *When VAT becomes payable*, *Corporation Tax (CT) payment and filing* and *Filing your tax return*; Internal Revenue Service (2025) *Instructions for Form 1120*, *Instructions for Form 1120-S* and *Instructions for Form 1065*, and (2026) *When to file*; Canada Revenue Agency (2026) *Reporting requirements and deadlines: file your GST/HST return*, *When to file your corporation income tax return* and *Tax deadlines for Canadian businesses and self-employed individuals*; Australian Taxation Office (2026) *Due dates for lodging and paying your BAS* and *Income tax return*; Inland Revenue (2026) *Filing GST* and *Income tax returns are due 7 July* (accessed 2 January 2027); all in `Sources.ts`. |
| F37 | HM Revenue & Customs (2025) *Find out if and when you need to use Making Tax Digital for Income Tax*, GOV.UK (accessed 2 January 2027). |

### 2.5 Every part of the app that rests on an outside source

Every outside page the app cites, by the part that uses it, read on 2026-12-26 on main. `Sources.ts` holds 158 references, each with a checked date; four files cite their pages directly. Each host passes the source rule (`isAcceptedHost`, tested in `Sources.test.ts`). **Watched by** says what tells the team that a page may have changed: the register's nightly check (section 5.4), the holiday review each 1 November, or nothing yet (the refresh proposal, R1 to R7, covers these).

| Part of the app | Where it lives | Pages | Kind | Oldest check | Watched by |
|---|---|---|---|---|---|
| Figures the law sets (F1, F2, F7, F10 to F14) and the activity code editions (L1 to L5) | `legal/LegalFigures.ts` | 55 | law, regulator, statistics office | 2026-10-23 | nightly check |
| US state fees, yearly taxes and sales tax (F3) | `legal/UsStates.ts` | 193 | state secretaries of state and revenue departments | 2026-11-19 | nothing yet |
| Public holidays (L10) | `legal/PublicHolidays.ts` | 21 | government holiday pages | 2026-12-16 | review each 1 November |
| Legal starts (L7, F5) | `legal/LegalStarts.ts` | 8 | registrars, tax offices | 2026-11-19 | nothing yet |
| Legal suggestions (F4, F17 to F20, L13, L14, L18) | `legal/LegalSuggestions.ts` | 25 | legislation, regulators | 2026-12-26 | nothing yet |
| Product safety (L11) | `legal/ProductSafety.ts` | 23 | product safety regulators | 2026-12-26 | nothing yet |
| The law behind an "i" (L17) | `legal/LawSources.ts` | 12 | tax offices | 2026-12-15 | nothing yet |
| Employee or in business (L12) | `capability/partnerGroups.ts` | 6 | tax and employment offices | 2026-12-16 | nothing yet |
| Funding you can apply for | `financial/fundingSchemes.ts` | 7 | government schemes, the British Business Bank's Start Up Loans, Futurpreneur | 2026-12-15 | nothing yet |
| Useful lives of assets (F8) | `UsefulLifeReferences.ts` | 1 | a state agency's schedule | 2026-12-26 | nothing yet |
| Intangible assets' lives (Global Settings) | `pages/GlobalSettings.tsx` | 5 | IFRS, ACCA, the IRS, the SEC | 2026-10-12 | nothing yet |
| Glossary and the "i" of the Financials | `data/glossary.ts`, the Financials editors | 23 + 20 | textbooks (OpenStax), universities, the SBA, the Federal Reserve | 2026-10-12 | not needed: definitions, not law |
| Demand, conversion and repeat-customer benchmarks (F9) | `DemandCapacity.ts`, `BusinessEngagementModel.ts` and six more (`useEngagementDemand.tsx`, `numberInput.ts`, `channelActivities.ts`, `JourneySuggestions.ts`, `BusinessCapabilityModel.ts`, `offeringShares.ts`) | 14 | universities, the US Trade Administration | 2026-12-15 | not needed: statistics, not law |
| Question choices (Profiles, Competitors, Segments, Strategy, Mission, Ambassador, Positioning) | `choices/*.ts`, `legal/shared.tsx`, `foundation/useFoundationSubsections.tsx` | 23 | universities and business schools | 2026-10-25 | not needed: methods, not law |
| Colour contrast in Brand Style | `BrandStyleEditor.tsx` | 1 | W3C (WCAG) | 2026-12-26 | not needed: a fixed standard |
| Channel fees (F6) | `channels/ChannelFeeData.ts`, in each note | 93 providers | each provider's own fee page | 2026-11-15 | nothing yet |

Two references are cited only in these documents (`weeksToMonths` in Research 1, `marketingManagement` in Interface 9). Ten that no part used were removed on 2026-12-26: the door-to-door and cooling-off pages of five countries (`LegalSuggestions.ts` cites the consumer law directly), two queueing references, the SBA's first-employee and personal-statement pages.

## 3. How it is usually done

**Rules as code (OpenFisca, used by governments; PolicyEngine UK).** Every figure the law sets is a **parameter** in its own file: a description, a unit, a legislative **reference**, and **values keyed by the date each starts**; a value applies until the next date, so the history and the published future sit side by side, and the calculation asks for the value **at a date** (OpenFisca, Legislation parameters). A value can carry its own reference. Future values announced but not yet in law are marked as expected.

**Legal registers (ISO 14001 and ISO 45001 practice).** A register lists each applicable law with what it requires, how it applies, the evaluation of compliance, actions and status. The standards set no review frequency; certification bodies recommend reviewing monthly so no change is missed (NQA, What does a good legal register look like).

**How the governments publish.** The UK publishes its figures on fixed cycles: the minimum wage rates each 1 April, announced in the autumn Budget (gov.uk, National Minimum Wage rates, which already lists the April 2027 rates); payroll rates and thresholds for each tax year from 6 April (HMRC, Rates and thresholds for employers 2026 to 2027); company fees by regulation. Classifications move on long cycles: NAICS every five years, NACE and ISIC about every fifteen.

**The pattern.** (a) one place for every figure; (b) each value dated by when it **starts**; (c) a reference per value; (d) a **checked** date and a **review** rhythm tied to the publisher's cycle (1 April, 6 April, 1 July, yearly, on change); (e) a routine that flags what is due; (f) the calculations read the value **in force on the date** they work for.

## 4. What TILES needs

1. One register for every row of section 2 (except F9, which is statistics).
2. Values dated by start, so a forecast month uses the figure in force that month.
3. A checked date and a next review date on every row.
4. The "i" of a card or check that uses a figure shows the value, "In force from …", "Checked …" and its source.
5. A nightly check that opens a GitHub issue when a row's review date has passed.
6. Updates reach the founder with the next deploy: the installed app shows "A new version of Tiles is ready". The app never fetches government sites itself (the Terms and the Beta lock rest on no outside calls, and the official pages have no stable machine format).

## 5. The proposal: the figures register

### 5.1 One module

`src/framework/engine/legal/LegalFigures.ts`, the one owner of every figure in section 2. Each row:

| Field | Meaning |
|---|---|
| `id` | stable key, e.g. `minimum-wage`, `consumption-tax-threshold`, `companies-house-fees`, `uk-sic` |
| `country` | ISO code (or `US-NY` for a state) |
| `label` | what the "i" names it, in the app's wording |
| `values` | a list of `{ from, value }`, oldest first; a value runs until the next `from`; values may be a number, an amount by band (`{ "21+": 12.71, "18-20": 10.85, ... }`) or an edition name |
| `unit` | `per hour`, `per year`, `one time`, `edition` |
| `source` | a `Sources.ts` key or the official page |
| `checked` | the date the values were read from the source |
| `review` | the rhythm: `yearly 04-01`, `yearly 07-01`, `yearly`, `on change` |
| `nextReview` | worked out from `checked` and `review` (never typed), or the start of the row's next dated value where that comes sooner (2026-12-27) |

Readers: `figureOn(id, country, date)` (the value in force on a date), `figureNow(id, country)`, `figureInfo(id, country)` (the lines for the "i").

### 5.2 Moving the figures in

The existing constants become rows and their code reads the register: F1 (`THRESHOLDS`), F2 and F5 (`LegalStarts.ts`'s fees and `LEGAL_FEES_CHECKED`), F3 (`US_STATES_CHECKED`: one row for the state table as a whole), F4, F6 (one row per country for the channel fee table's checked date; the rows stay in `ChannelFeeData.ts`, their owner), L1 to L7 (the edition held, with the newer edition and its status as a note). F7 enters new.

### 5.3 The "i"

Every card or check that uses a register figure shows, in its "i", three lines after the text: the value, "In force from 1 Apr 2026" (and "Changes to £13.21 on 1 Apr 2027" where a later value is known), "Checked 14 Dec 2026", and the Source link. One shared part (`FigureNote`) beside `SourceNote`, so every place shows it alike. Built on 2026-12-14 as one sentence, `figureNote` in `LegalFigures.ts`: "In force from 1 Apr 2026; £13.21 from 1 Apr 2027. Checked 14 Dec 2026.", or "Expected from 1 Apr 2028, the average of the last 3 rises." after the last published value, or "In force on …" where the source gives no start; every place that shows a register figure puts it after its help text, beside the Source link.

Laid out since 2026-12-27 (owner: *"The information should be well structured. The app pays attention to accessibility and to people with dyslexia and other reading problems and distruction."*): an "i" draws each figure as Interface 9 s8.9 lays it out, from `figurePeriods` (`LegalFigures.ts`): the figure's name, then each dated part under its own heading ("From 1 Apr 2026", "From 1 Apr 2027", "Expected from 1 Apr 2028" with what it rests on), one value a row with whom it is for first, then the register's note and "Checked 27 Dec 2026." on lines of their own. `figuresInForce` gives each row as `table` for an "i" and as `text` for the Workbook's Review, which keeps one line a figure, each part a short sentence ("In force from 1 Apr 2026. From 1 Apr 2027: £13.21. Checked 14 Dec 2026."), with no semicolons. The register's notes are written as whole sentences, never joined by a semicolon.

### 5.4 The nightly check

Each night the refresh (`npm run figures:refresh`, `tools/scripts/figures/refresh.mjs`; the nightly job `figures-refresh`) reads every row on its page (section 5.8):

- **Found as held:** its evidence and checked day move on. When a row that was due for review is found so, the night opens one pull request, "Figures read again", holding only the evidence (`evidence.json`, `figuresChecked.ts`, the log); it merges by itself once its checks pass, as it changes no figure (the merge rule, AI 9 s6).
- **Changed on its page:** a line of the row's last quote now stands with other numbers ("Basic Minimum Rate (per hour): $14.00", now "$15.00"). The issue "Figures due for review" lists the figure, the old and new numbers, the lines the page now shows and its link; a person adds the new dated value and merges. A changed figure never enters the register by itself.
- **Read by a person:** a row whose page the machine cannot quote, read from it by a person, who sets its `checked` to that day: it is not listed again until its next review, as the person's reading is later than the machine's last.
- **Due, and a machine cannot read it** (the site refuses a machine, the page holds no text, the page was rewritten): listed in the same issue, with why, as the reminder did; so is a public holidays list due for review.
- **On the day a law changes** (owner, 2026-12-27: *"if we now when they are going to change or being updated the law, then the best is to check it on that date. Otherwise checks could run periodically."*): a row is due on the start of its next dated value, a published one or an official estimate, where that comes before its review day (`nextReview`). So a page a machine cannot read reaches a person on the change date too.
- **A part of a value on a page of its own** (`alsoFrom` on the row): the nightly refresh reads those keys there and the rest on the row's own page. The US federal minimum wage's $7.25 is read on the state table, its youth wage of $4.25 on Fact Sheet #32 (2026-12-27: the state table never showed the youth wage, so the row read as missing).
- **A next value announced on its page:** a page that still shows the value held, with a line of the same words beside it that names this year or a later one and a number the row holds in none of its values ("From 1 April 2027: £13.21" beside "From 1 April 2026: £12.71"), is listed at once, due or not, for a person to add the dated value (`announcedOf`, `quote.mjs`). A row whose next value the register already holds says nothing.

The issue holds one list at a time: a night adds a comment only when the list differs from the last one, and a night with nothing for a person closes the issue. The script exits 0, or 1 on a fault, which fails the job and opens no issue or pull request. A row read again is never due on the day it is checked, and a review in months stays inside its month (checked on 31 August, due on the last day of February); a test holds both for every row. A unit test fails if a row has no source, no checked date, or values out of date order.

- **The public holidays register** (`PublicHolidays.ts`, Questions 19 s4.14, 2026-12-16) is kept the same way: each list has its source, the day it was read and a yearly review day, and the nightly refresh lists the lists due for a person.

### 5.5 The review rhythms

| Row | Rhythm |
|---|---|
| UK minimum wage | yearly, 1 April (announced in the autumn Budget: check in December) |
| UK payroll and tax figures (when held) | yearly, 6 April |
| Australian ASIC fees | yearly, 1 July |
| Other fees and thresholds | yearly from the checked date |
| Classifications, legal forms | every 6 months (watch for the register's move) |
| Channel fees | every 6 months |

### 5.6 What it does not do

It does not add questions. It does not hold figures nobody uses: National Insurance bands, SEIS/EIS limits, Universal Credit allowances or the Start Up Loans rate enter only with the card or check that needs them. The app on a founder's device never fetches a government site: the pages are read by the refresh (section 5.8), on GitHub. It does not change saved answers (a founder's own amounts stay theirs).

### 5.7 The log and the years ahead

Asked by the owner on 2026-12-14 (08:39 UTC+2): "for these changes should keep a log and track, because e.g. a salary at the first year for an employer could have been legal, but it would require to increase it at the 2nd one"; and "is there any information or insights regarding future changes (3 year period)".

**The log.** A row's values are never removed once past; each keeps its start day and, where known, the day it was published (`published`). The values are the figure's log, and the git history and the records log (Records 1) say who changed a row and when. A forecast reads the value of each of its months, so a salary legal in its first year is flagged in the month a later rate overtakes it (R1).

**What is known three years ahead (UK minimum wage, read 2026-12-14).** In law, one year ahead: the rates from 1 April 2027 (£13.21, £11.27, £8.31, £8.31) were published in October 2026 (gov.uk, Minimum wage rates for 2027). The direction, without figures: the government's remit asks the Low Pay Commission to use two-thirds of median earnings as the key reference point, which the Commission estimates would need £13.44 by October 2027, and restates the commitment to align the 18 to 20 rate with the National Living Wage, the timing left to the Commission (LPC consultation letter 2026; LPC advice on 2027 rates). The recent rises: 6.7% (2025), 4.1% (2026), 3.9% (2027).

**Expected values (decided by the owner, 2026-12-14 10:04 UTC+2: "prioritise 1st the published, and then the backed and labelled"; built).** The forecast uses the published value of each month first. After the last published value has run a year, `figureExpectedOn` takes for each later year, on the same day of the year, the best supported value there is, in this order:

| Level | Basis | Where held | Rows today |
|---|---|---|---|
| 1 | Published in law | `values` | every row |
| 2 | A formula set in law, with the official inflation forecast for the year before | the row's `indexation` (rounding step, forecast by year, the law and the forecast as sources) | Canada federal minimum wage: Canada Labour Code s178.1, CPI ratio rounded up to $0.05, never lower; Bank of Canada October 2026 projection 2.9% (2026), 3.1% (2027), 2.2% (2028): $18.70 (2027), $19.30 (2028), $19.75 (2029) |
| 3 | An official estimate of a later value | a dated value with `estimate` (its source); never in force (`figureOn` skips it) | none yet: the Low Pay Commission publishes its central estimate for the year ahead each spring (the April 2028 estimate is due in spring 2027; the nightly review catches it) |
| 4 | The trend: the average yearly rise of the last three published changes, band by band | computed | every other figure (UK about 4.9% a year: £13.86 from April 2028) |

A year the forecast does not reach falls back to the next level; a value is labelled by the weakest level it took (`basis`). Values are shown to two decimals. A projected value is always marked "expected" with its basis in the "i" ("Expected from 1 Apr 2027, the law's yearly rise by consumer prices, with the Bank of Canada's forecast.") and the Review, never shown as law; an edition is never projected. The Canadian provinces and US states that index their rates by law use their own region's prices, for which no official forecast exists: they stay on the trend (level 4). A row with `indexation` is read again every 3 months, as the Bank of Canada updates its projection each quarter.


### 5.8 The refresh and its evidence

Asked by the owner on 2026-12-26 (22:53 UTC+2): "refresh automatically with an evidence and log input"; go on 2026-12-27 (07:19 UTC+2) on the proposal https://claude.ai/artifact/9xStpTeMbA3C2HNXEvNNg1.

- **The reader** (`tools/scripts/figures/read.mjs`, with `pageText.mjs` and `quote.mjs`) opens each row's page, takes its text (an HTML page's words; a PDF through `pdftotext`) and looks for each number of the value in force in the forms a page writes it ("12,000", "£5 million", "1½", "14 days", "31 December 2027"). A deadline's month and day of the month are also looked for as ordinals ("the 4th month", "the ninth month", "the 23rd"), and a day of the year as "15 June" or "June 15" (F36). On a page that lists many places (the US Department of Labor's table) it reads only the part under the place's name. It names itself honestly to each site.
- **The evidence** (`tools/scripts/figures/evidence.json`), one entry per row: the page's address, the time it was read, the lines that show the value word for word, and the page's fingerprint (the first 16 hex digits of the SHA-256 of its text). A row the machine cannot read keeps its last reading and says why it waits for a person (`waiting`). A test fails when a row has no entry (`figuresEvidence.test.ts`).
- **The checked day.** A row whose value the reader found is checked that day: `figuresChecked.ts`, generated from the evidence, holds the day for each row, and the register takes the later of it and the row's own `checked`, so its next review moves a full rhythm on.
- **Read on 2026-12-27:** 95 of the 118 rows were found on their pages. One change was found: Florida's minimum wage is $15.00 from 30 September 2026 (the register held $14.00), now a dated value. 23 rows wait for a person: the site refuses a machine (the Fair Work Commission, the ATO, Australia's Department of Social Services and Services Australia, the Fair Work Ombudsman, the Northwest Territories, Nunavut, Prince Edward Island, Quebec's CNESST, Yukon, Ireland's RBO), the page holds no text (the Census Bureau's spreadsheet, EUR-Lex's directive page), the value is a sum the page shows in parts (Ireland's couple rate, €254 + €168.60), the row holds no number (the US's annual leave, Ireland's hallmarking of every item), an edition's name worded otherwise on its page (L1 to L5), or the page shows no such figure (Australia's company fees: the business.gov.au page lists only business name fees).

## 6. The Review section

**Today** (Specifications 06-workbook, "The section: Review"; `ReviewItems.ts`): four groups, Still open, Worth a second look, Key dates (not counted), Missing from the documents; each item one sentence with Go there and, for legal items, a Source link; the Handbook's Total review shows every Organisation. It already says when the official fees were checked more than 12 months ago.

**Proposed changes** (each small; nothing removed):

| # | Change | Why |
|---|---|---|
| R1 | **A figure changes**: in Worth a second look, one item when a register value that the Organisation's answers use changes within the plan, e.g. "The minimum wage for 21 and over rises to £13.21 on 1 Apr 2027: Staff card Barista is paid £12.80 an hour." Go there opens the card. | The founder sees a law change before it bites; it follows the register's dated values. |
| R2 | **Key dates from the law** (built 2026-12-14: the confirmation statement and the minimum wage's next change; the tax return dates wait for the accounting year end, which the app does not ask): the recurring deadlines the app already knows for the Organisation's legal form (confirmation statement, Company Tax Return, Corporation Tax payment, PAYE before the first payday) and the dates a used figure changes (1 April), each once in the key dates. | The key dates today hold only the plan's own milestones; the legal starts already hold these deadlines as text. |
| R3 | **Checked date on legal items** (built 2026-12-14 for the threshold item): each legal item ends "Checked 19 Nov 2026" beside its Source, from the register. | Same lines as the "i" (5.3); the founder can judge how fresh a figure is. |
| R4 | **The 12-month fee item reads the register** (built 2026-12-14): "the official fees were last checked …" comes from the rows the Organisation uses, not one constant. | One owner of the date. |
| R5 | **Figures in force** (built 2026-12-14; owner, 10:17 UTC+2: "In Workbook, as for every country (organisation) is different. If more than 1 organisation are in the same country could share the same"): a group of each Organisation's Review, the register's rows for its country and state or province (minimum wage, registration threshold, registry fees), each with its value, its "i" sentence and its Source; not counted. In the Handbook's Total review each figure shows once, under the first Organisation that uses it. | Lets the founder see every figure the app relies on, in one place. |

## 7. The plan

| Step | What | Time |
|---|---|---|
| 1 | This document (docs PR) | done with this PR |
| 2 | `LegalFigures.ts` with its readers and test; UK minimum wage 2024 to 2027 rows; the Staff minimum-wage check in the Costs work reads it | about 2 hours |
| 3 | Move F1 to F6 and L1 to L7 into the register; their code reads it; channel fee and fee dates from it | about 3 hours |
| 4 | `FigureNote` in the "i" of every card or check that uses a register figure | about 1.5 hours |
| 5 | `figures:due` and the nightly issue | about 1 hour |
| 6 | Review R1 to R5 | about 4 hours |
| 2a | The log (`published`) and expected values (5.7) | with step 2 |
| 7 | Minimum wage for IE, US (federal and each state), CA (federal), AU, NZ: done with step 2; the Canadian provinces and territories followed the same day | done |

Each step is its own short PR, merged once green.

## 8. Open for the owner

Nothing open: the owner decided expected values (5.7) and the Figures in force list (R5) on 2026-12-14.

## 9. Sources

- HMRC (2026) *Carry forward Corporation Tax losses*. Available at: https://www.gov.uk/guidance/carry-forward-corporation-tax-losses (Accessed: 28 December 2026).
- HMRC (n.d.) *BIM85060: Trade losses, types of relief: carry forward of losses*, Business Income Manual. Available at: https://www.gov.uk/hmrc-internal-manuals/business-income-manual/bim85060 (Accessed: 28 December 2026).
- Internal Revenue Service (2022) *Update to 2021 Pub. 536 for certain post-2020 NOL deductions*. Available at: https://www.irs.gov/node/117776 (Accessed: 28 December 2026).
- Canada Revenue Agency (2026) *Line 25200: Non-capital losses of other years*. Available at: https://www.canada.ca/line-25200 (Accessed: 28 December 2026).
- Australian Taxation Office (2026) *How to claim a tax loss*. Available at: https://www.ato.gov.au/businesses-and-organisations/income-deductions-and-concessions/losses/losses/how-to-claim-a-tax-loss (Accessed: 28 December 2026).
- Inland Revenue (2026) *Shareholder continuity test* and *Business continuity test*, Carrying company losses forward. Available at: https://ird.govt.nz/income-tax/income-tax-for-businesses-and-organisations/income-tax-for-companies/losses-for-companies/carrying-company-losses-forward/shareholder-continuity-test (Accessed: 28 December 2026).
- Revenue (2026) *Corporation Tax: Trading losses*. Available at: https://www.revenue.ie/en/companies-and-charities/corporation-tax-for-companies/corporation-tax/trading-losses.aspx (Accessed: 28 December 2026).
- Companies House (2026) *Keeping your standard industrial classification (SIC) code accurate*. Available at: https://companieshouse.blog.gov.uk/2026/05/28/keeping-your-standard-industrial-classification-sic-code-accurate/ (Accessed: 14 December 2026).
- CSO (n.d.) *NACE: Classification of economic activities*. Available at: https://www.cso.ie/en/methods/classifications/csodatastandardsandclassifications/csostatisticalclassifications/nace-classificationofeconomicactivities (Accessed: 14 December 2026).
- Eurostat (n.d.) *NACE: transition*. Available at: https://ec.europa.eu/eurostat/web/nace/transition (Accessed: 14 December 2026).
- GOV.UK (2026) *National Minimum Wage and National Living Wage rates*. Available at: https://www.gov.uk/national-minimum-wage-rates (Accessed: 14 December 2026).
- HMRC (2026) *Rates and thresholds for employers 2026 to 2027*. Available at: https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027 (Accessed: 14 December 2026).
- NQA (2021) *What does a good quality legal register look like?* Available at: https://www.nqa.com/medialibraries/NQA/NQA-Media-Library/PDFs/NQA-Webinar-What-Does-a-Good-Quality-Legal-Register-Look-Like-23-03-21-Guidance.pdf (Accessed: 14 December 2026).
- Low Pay Commission (2026) *LPC advice to Government on 2027 minimum wage rates*. Available at: https://www.gov.uk/government/publications/minimum-wage-rates-for-2027/lpc-advice-to-government-on-2027-minimum-wage-rates (Accessed: 14 December 2026).
- Low Pay Commission (2026) *LPC consultation letter 2026*. Available at: https://www.gov.uk/government/consultations/low-pay-commission-consultation-2026/lpc-consultation-letter-2026 (Accessed: 14 December 2026).
- Office for National Statistics (2026) *UK SIC 2026 revision process*. Available at: https://www.ons.gov.uk/methodology/classificationsandstandards/ukstandardindustrialclassificationofeconomicactivities/uksic2026revisionprocess (Accessed: 14 December 2026).
- Office of Management and Budget (2026) *North American Industry Classification System: revision for 2027*, Federal Register, 13 July 2026. Available at: https://www.govinfo.gov/content/pkg/FR-2026-07-13/pdf/2026-14086.pdf (Accessed: 14 December 2026).
- OpenFisca (n.d.) *Legislation parameters*. Available at: https://openfisca.readthedocs.io/en/latest/coding-the-legislation/legislation_parameters.html (Accessed: 14 December 2026).
