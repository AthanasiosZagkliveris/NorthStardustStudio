# 27. The law behind each rule

Status: **research**, written 2026-12-26. For every rule, option and behaviour the app rests on a law for, the body that makes it, the law (act and section, or order), the place inside the country where another body makes it instead, what the app holds today, and the gap. Asked by the owner on 2026-12-26 (22:57 UTC+2): "Every law that the app uses to back up its options and behaviours, needs to be found. If a federal law does not cover it, then should check which one covers it. The same process should apply to the other countries that the app covers." And (23:01 UTC+2): "Or just check direct what shape that law. May it is something else (Union, etc)."

Related: Research 25 (each figure and its dates: the rows F1 to F21 and L1 to L18 named here), Research 26 (the levels of government in each country, and the gaps G1 to G12), Questions 10 (the legal starts and suggestions). The figures themselves live in Research 25 and are not repeated here.

## 1. How the research was done

**In the app.** Every rule in `src/framework/engine/legal/` on main at `68a1cb74`: the 20 legal starts of `LegalStarts.ts` (GB1 to GB10, IE2 and IE3, US1 to US10, CA1 and CA2, AU1 and AU2, NZ1 and NZ2), the suggestions of `LegalSuggestions.ts` (VAT and GST, professional registration, product safety, hallmarks, zero rates, product liability, children online, working with children, professional indemnity, public liability, GB13, GB18, GB11, GB17, the right to cancel, digital VAT, the fees, the US state lines), the figures of `LegalFigures.ts` and the lists of Research 25.

**At the source.** Each rule was traced to the body that makes it, read on that body's own page, without assuming that a national law sits above a regional one. The bodies found are of eight kinds (section 2). Section 5 gives the breaks in a working day for every country, US state and province, and section 6 the official page of each act.

## 2. Who makes a rule

| Kind of maker | What it makes for the app's rules | Example |
|---|---|---|
| **The European Union** | Regulations that apply directly, and directives each member state writes into its own law | Ireland's VAT, data protection, consumer cancellation, product safety and working time; product safety in Northern Ireland under the Windsor Framework |
| **The national parliament** | The act, and the regulations made under it | The Companies Act 2006 (UK), the Corporations Act 2001 (Australia), the FLSA (US) |
| **A devolved, state, provincial or territorial legislature** | Its own act on the matters given to it | Scotland's income tax and business rates; each US state's LLC act and sales tax; each province's employment standards act; each Australian state's payroll tax |
| **A model law that each state passes as its own** | The same text, made law state by state | Australia's model work health and safety laws (Safe Work Australia), passed by every state but Victoria |
| **A council or city** | Local taxes, licences, trading hours, higher minimum wages | Business rates in England (set nationally, collected locally); US city minimum wages; NZ councils' food registration |
| **A tribunal or a sector agreement made binding** | Pay, hours and breaks for one industry, above the national floor | Australia's modern awards (the Fair Work Commission); Ireland's Employment Regulation Orders and Sectoral Employment Order; the Agricultural Wages Orders of Scotland and Wales; Quebec's collective agreement decrees |
| **A regulator's code under an act** | A code that the act makes binding | The ICO's Children's code (Data Protection Act 2018 s.123); HSE approved codes |
| **A licence or a scheme** | A private licence that the law makes necessary, or a scheme whose rule is not law | TheMusicLicence (PPL PRS) under the Copyright, Designs and Patents Act 1988; the MCS insurance-backed guarantee |

A **collective agreement** that one employer makes with a trade union binds only that employer and its staff. It does not set a rule for a founder who has not signed one, so the app holds none. Only the sector orders in the table bind every employer in the industry.

## 3. The rules, by area

Each table gives the app's rule, then the maker and the law, then where inside the country another body makes it, then what the app holds and the gap. "One rule" means the same law covers the whole country.

### 3.1 Forming the business and its yearly filings (Legal Starts)

| Rule | Maker and law | Where another body makes it | App today and gap |
|---|---|---|---|
| GB1 to GB4, GB7: incorporation, confirmation statement, accounts, PSC register, company details | UK Parliament: the Companies Act 2006 (Part 2; s.853A; Part 15; Part 21A) and the Company, Limited Liability Partnership and Business (Names and Trading Disclosures) Regulations 2015 | One rule: company law is reserved for Scotland and Wales and excepted for Northern Ireland | Held for the UK. No gap |
| GB6: Company Tax Return and Corporation Tax | UK Parliament: the Finance Act 1998 Sch. 18 and the Corporation Tax Act 2009 | One rule | Held. No gap |
| GB10: PAYE before the first payday | UK Parliament: the Income Tax (Pay As You Earn) Regulations 2003 | One rule | Held. No gap |
| IE2, IE3: annual return, beneficial owners | The Oireachtas, writing in the EU's anti-money-laundering directive for IE3: the Companies Act 2014 s.343; S.I. No. 110/2019 | One rule | Held. No gap |
| US1: the EIN | Congress: 26 U.S.C. s.6109 | One rule | Held. No gap |
| US2 to US4, US10: formation, publication, yearly reports, fixed yearly taxes | **Each state's** legislature: its LLC and corporation acts (New York's LLC Law s.206 for publication; California's $800 yearly tax) | No federal law: 50 states and DC | Held for the state of formation (`UsStates.ts`). A business that works in another state registers there too; the app holds the state of formation's filings only (G11), and reads the state where it works from the ZIP code for its sales tax (`legal/PlaceOfWork.ts`) |
| CA1, CA2: incorporation, yearly return | Parliament: the Canada Business Corporations Act s.263, for a federal corporation; each province's business corporations act for a provincial one | A federal corporation also registers in each province where it carries on business; Corporations Canada registers it in Ontario, Nova Scotia and Newfoundland and Labrador at the same time, and in the others the founder registers it | Federal fees held. The registration in the province where a corporation works, where that is not its own, is the legal start CA3 (the province from the postal code, `legal/PlaceOfWork.ts`); a provincial corporation's own fees are not held (G13) |
| AU1, AU2: registration, yearly review | Commonwealth Parliament: the Corporations Act 2001 | One rule | Held. No gap |
| NZ1, NZ2: incorporation, yearly return | Parliament: the Companies Act 1993 s.214 | One rule | Held. No gap |

### 3.2 Tax on sales and on profit

| Rule | Maker and law | Where another body makes it | App today and gap |
|---|---|---|---|
| VAT or GST registration threshold and standard rate (F1, F12) | GB: UK Parliament, the Value Added Tax Act 1994 Sch. 1. IE: the **EU** VAT Directive 2006/112/EC, written into the VAT Consolidation Act 2010. CA: Parliament, the Excise Tax Act (the $30,000 small supplier). AU: the A New Tax System (Goods and Services Tax) Act 1999 s.23-15. NZ: the Goods and Services Tax Act 1985 s.51 | GB: Northern Ireland follows EU VAT rules for goods. CA: the HST provinces, and the provincial sales taxes of British Columbia, Saskatchewan and Manitoba, and Quebec's QST, made by each province | Held nationally. Gap G2: Canada holds the 5% GST only |
| US sales tax (`US-sales-tax`) | **Each state's** legislature, with counties and cities adding their own; registration where sales pass the state's threshold | No federal sales tax | Held for the state where the business works (`legal/PlaceOfWork.ts`: the ZIP code, else the state of formation) |
| Zero rates: children's clothing, books and e-publications (`GB-zero-rate`, `IE-zero-rate`, `GB-e-publications`) | GB: the VAT Act 1994 Sch. 8 (Groups 3 and 16). IE: the EU Directive's reduced rates list, written into the VAT Consolidation Act 2010 Sch. 2 | One rule each | Held. No gap |
| Digital sales abroad (`-digital-vat`, L18) | The **EU**: the One Stop Shop (Directive 2006/112/EC as changed by Directive 2017/2455), with the €10,000 EU-wide threshold | One rule for the EU | Held for GB and IE sellers. No gap |
| Tax on profit (L17, the "i") | GB: UK Parliament, with the **Scottish Parliament** setting income tax rates on earnings. US: federal and **state** income taxes. CA: federal and **provincial** rates; Quebec its own return. IE, AU, NZ: national | As in the column before | The founder types the rate; the "i" names Scotland's own bands for a business working there (`LawSources.ts` incomeTaxOfPlace) |

### 3.3 What an employer pays on top of pay

| Rule | Maker and law | Where another body makes it | App today and gap |
|---|---|---|---|
| Employer's National Insurance, PRSI, FICA, CPP and EI, super, KiwiSaver (L17, the "i") | GB: the Social Security Contributions and Benefits Act 1992. IE: the Social Welfare Consolidation Act 2005. US: 26 U.S.C. ss.3111 and 3301. CA: the Canada Pension Plan and the Employment Insurance Act. AU: the Superannuation Guarantee (Administration) Act 1992. NZ: the KiwiSaver Act 2006 | US: each **state's** unemployment tax and workers' compensation law. CA: **Quebec's** QPP and QPIP; each province's workers' compensation board; **employer health taxes**: Ontario and British Columbia exempt the first $1,000,000 of pay, Manitoba up to $2.25 million, Newfoundland and Labrador $2 million; Quebec's Health Services Fund contribution is paid by every employer, at a rate set by total payroll. AU: each **state's** payroll tax, paid where the workers are, and its workers' compensation. NZ: ACC levies, national | The founder types the on-cost rate; the "i" names the national charge. Gaps G3 (Quebec), G8 (Australian states). **Gap G14 (new):** the "i" names no provincial employer health tax |

### 3.4 Pay, working time, breaks and holidays

| Rule | Maker and law | Where another body makes it | App today and gap |
|---|---|---|---|
| Minimum wage (F7) | GB: the National Minimum Wage Act 1998, UK-wide. IE: the National Minimum Wage Act 2000. US: the FLSA, 29 U.S.C. s.206; s.218(a) keeps every higher state or local minimum. CA: each **province's** act; the Canada Labour Code for federally regulated work. AU: the Fair Work Act 2009 (the annual wage review). NZ: the Minimum Wage Act 1983 | **Sector orders above the floor:** AU modern awards (each award's rates for its industry); IE Employment Regulation Orders (contract cleaning, security, early years) and the Sectoral Employment Order for construction; GB the Agricultural Wages Orders of Scotland and Wales, and Northern Ireland's Agricultural Wages Board; Quebec's collective agreement decrees. US: **city** minimum wages (Denver's is $19.29 in 2026; Seattle sets its own) | National, state and provincial floors held. **Gap G15 (new):** no sector order is named; an Australian staff card uses the national minimum where an award sets its own minimum rates |
| Least paid leave a year (F13) | GB: the Working Time Regulations 1998 (Great Britain) and the Working Time Regulations (Northern Ireland) 2016. IE: the Organisation of Working Time Act 1997 s.19, writing in the EU Working Time Directive 2003/88/EC. US: no federal or state law sets paid vacation. CA: each **province's** act. AU: the Fair Work Act s.87. NZ: the Holidays Act 2003 s.16; the Employment Leave Act 2026 replaces the Holidays Act from 6 August 2028 | GB: Northern Ireland's own regulations, with the same 5.6 weeks. CA: each province's own weeks | Gap G1: Ontario's for every province |
| Overtime week and rate (F14) | US: the FLSA, 29 U.S.C. s.207, 40 hours; s.218(a) keeps every state rule that is better for the worker. CA: each **province's** act. AU: **awards** set overtime; the Fair Work Act sets none. GB, IE, NZ: no law sets an overtime rate | US: **California** pays 1.5 times after 8 hours in a day and double after 12; other states set daily overtime too. CA: Ontario after 44 hours a week; British Columbia after 8 hours a day and 40 a week | Gaps G1 and G10; AU awards (G15) |
| Breaks in a day (F15) | GB: the Working Time Regulations 1998 reg.12 (Great Britain), Northern Ireland's 2016 regulations. IE: the Organisation of Working Time Act s.12. US: **states only**; federal law sets none. CA: each **province's** act. AU: **awards**; the Fair Work Act sets none. NZ: the Employment Relations Act 2000 s.69ZD | 21 US states set a break for adults; each of the 13 provinces and territories has its own rule (section 5) | Gaps G1, G5 and G10, answered by the breaks proposal |
| Pay for a public holiday worked (F16) | CA: each **province's** act. NZ: the Holidays Act 2003 s.50. AU: **awards** set the penalty rate. GB, IE: no premium in law (IE s.21: a paid day off on the day, a paid day off within a month, an extra day of annual leave or an extra day's pay, as the employer chooses) | CA by province; AU by award | Gap G1 (Ontario's for every province); AU award premiums not held (G15) |
| Public holidays (L10) | GB: the Banking and Financial Dealings Act 1971, with the **Scottish** St Andrew's Day Bank Holiday Act 2007 and Northern Ireland's own days. IE: the Organisation of Working Time Act Sch. 2. US: 5 U.S.C. s.6103, for federal staff only; **states** set their own. CA: each **province's** act. AU: each **state's** Holidays Act. NZ: the Holidays Act s.44, with regional anniversary days | As in the column before | Held by nation, province and state. No gap |
| Employee or in business (L12) | GB: the tax and employment tests, UK-wide. IE: Revenue's code of practice. US: the IRS common-law test and the DOL's economic reality test, with **state** tests such as California's ABC test (Labor Code s.2775). CA: the CRA's test; Revenu Québec in Quebec. AU: the Fair Work Act s.15AA. NZ: the Employment Relations Act s.6 | US states; Quebec | One national page each. **Gap G16 (new):** the US "i" does not say that some states apply a stricter test |

### 3.5 Safety at work and the employer's insurance

| Rule | Maker and law | Where another body makes it | App today and gap |
|---|---|---|---|
| Employers' liability insurance (GB11, F17) | **Great Britain**: the Employers' Liability (Compulsory Insurance) Act 1969. **Northern Ireland**: the Employer's Liability (Defective Equipment and Compulsory Insurance) (Northern Ireland) Order 1972 and the Employer's Liability (Compulsory Insurance) Regulations (Northern Ireland) 1999 | Northern Ireland's own law, with the same £5 million least cover (HSENI) | Held for the UK; the figure holds in Northern Ireland, where GB11 cites HSENI's page and names no exemption |
| Workers' compensation | US: each **state's** law. CA: each **province's** board. AU: each **state's** scheme. NZ: ACC, national. IE: none compulsory | As in the column before | Not held as a suggestion. Part of G8 |
| Safety at work | GB: the Health and Safety at Work etc. Act 1974 (Great Britain); the 1978 Order in Northern Ireland. AU: the **model** WHS laws passed by each state; Victoria's own act. Others: national acts | As in the column before | Not held as a rule. No gap for the app's rules |

### 3.6 Selling to consumers

| Rule | Maker and law | Where another body makes it | App today and gap |
|---|---|---|---|
| The right to cancel (F20, `-cancel-digital`, `-cancel-service`) | GB: the Consumer Contracts (Information, Cancellation and Additional Charges) Regulations 2013, UK-wide. IE: the **EU** Consumer Rights Directive 2011/83/EU, written into the Consumer Rights Act 2022. US: the FTC's Cooling-Off Rule, 16 CFR Part 429, for sales away from the seller's place, with **state** laws adding more. CA: each **province's** consumer protection act. AU: the Australian Consumer Law (a Commonwealth schedule that each state applies). NZ: the Fair Trading Act 1986, uninvited direct sales | US states; CA provinces | Held for GB and IE; the US, CA, AU and NZ rules are cited in `Sources.ts`. No new gap |
| Hallmarks (F19) | GB: the Hallmarking Act 1973, UK-wide. IE: the Hallmarking Act 1981 | One rule each | Held. No gap |
| Product liability (`product-liability`) | GB: the Consumer Protection Act 1987 Part 1 (Great Britain) and the 1987 Order (Northern Ireland). IE: the Liability for Defective Products Act 1991, from the **EU** directive. US: **state** law. CA: **provincial** law, and Quebec's Civil Code. AU: the Australian Consumer Law Part 3-5. NZ: the Fair Trading Act and negligence; ACC covers injuries and restricts suing for them | US states; CA provinces | One sentence for every country; New Zealand's says that ACC covers a person's injury and the law bars suing for it, so the cover is for damage to property (Accident Compensation Act 2001 s.317) |
| Public liability, professional indemnity (`public-liability`, `professional-indemnity`) | No law makes them compulsory for a small business, except where a licence or a professional body asks for them | Licences by council (GB, IE, NZ), state (US, AU) or province (CA) | Suggested by activity. No gap |

### 3.7 Product safety

| Rule | Maker and law | Where another body makes it | App today and gap |
|---|---|---|---|
| Product safety by kind (L11, F21) | GB: the General Product Safety Regulations 2005 and the sector regulations (toys, electrical, cosmetics, PPE), **Great Britain** only. Northern Ireland and IE: the **EU** General Product Safety Regulation 2023/988 and the EU sector rules. US: Congress, the Consumer Product Safety Act and the CPSIA (children's products), with **state** rules such as California's Proposition 65. CA: Parliament, the Canada Consumer Product Safety Act. AU: the Australian Consumer Law's mandatory standards. NZ: the Fair Trading Act's product safety standards | Northern Ireland; US states | Held nationally; a business working in Northern Ireland is told the EU's rules apply there (GB-NI-goods). California's Proposition 65 is named for a business working there (US-CA-prop65, OEHHA); **Gap G18:** no other state's own product rule is named |

### 3.8 Data, children and the checks for working with them

| Rule | Maker and law | Where another body makes it | App today and gap |
|---|---|---|---|
| Data protection fee (GB13, F4) | UK Parliament: the Data Protection (Charges and Information) Regulations 2018, UK-wide | One rule | Held. No gap |
| Personal data | GB: the UK GDPR and the Data Protection Act 2018. IE: the **EU** GDPR 2016/679 and the Data Protection Act 2018. US: no general federal law; **state** consumer privacy laws, such as California's CCPA. CA: PIPEDA, with Quebec's, Alberta's and British Columbia's acts in its place. AU: the Privacy Act 1988, which leaves out a business with a turnover of $3 million or less unless, for example, it is a health service provider or trades in personal information. NZ: the Privacy Act 2020 | US states; three provinces | The GB fee; Australia's Privacy Act line with its $3 million turnover line and the businesses covered whatever their size (AU-privacy, Research 25 F18b) |
| Children online (L14) | GB: the ICO's Children's code (Data Protection Act 2018 s.123). IE: the DPC's Fundamentals, under the **EU** GDPR. US: COPPA, 15 U.S.C. s.6501, under 13. AU: the Children's Online Privacy Code (Privacy Act). CA: PIPEDA; NZ: the Privacy Act | US states add their own | Held. No gap for the app's rule |
| Working with children (L13) | GB by nation: the Safeguarding Vulnerable Groups Act 2006 (England & Wales), the Disclosure (Scotland) Act 2020 and PVG scheme, the 2007 Order (Northern Ireland). IE: the National Vetting Bureau Acts 2012 to 2016. US: **state** law. CA: the vulnerable sector check (the Criminal Records Act), asked for by the organisation. AU: each **state's** Working with Children Check. NZ: the Children's Act 2014, for state-funded work | As in the column before | Held by nation and state. No gap |

### 3.9 Premises and local rules

| Rule | Maker and law | Where another body makes it | App today and gap |
|---|---|---|---|
| Small business rate relief (GB17, F18) | Each nation: England's Local Government Finance Act 1988; **Wales**: 100% relief up to £6,000 rateable value, tapering to nothing at £12,000; **Scotland**: the Small Business Bonus Scheme, 100% up to £12,000, tapering to nothing at £20,000; **Northern Ireland**: 50% up to £2,000 net annual value, 25% up to £5,000 and 20% up to £15,000 | Four schemes | Each nation's, for the nation where the premises are (`legal/PlaceOfWork.ts`; Research 25 F18) |
| Music licence (GB18) | UK Parliament: the Copyright, Designs and Patents Act 1988; the licence comes from PPL PRS | Copyright law is national in every country; each has its own licensing bodies | GB (TheMusicLicence), IE (IMRO and PPI), AU and NZ (OneMusic), each with its official page. **Gap G20:** the US and Canada, until an official page names the licence plainly |
| Shop trading hours (L15) | GB: the Sunday Trading Act 1994 (England & Wales), Northern Ireland's 1997 Order; Scotland none. CA: each **province** (Ontario's Retail Business Holidays Act). AU: each **state's** trading hours act. NZ: the Shop Trading Hours Act 1990, with councils' Easter Sunday policies. IE: none. US: a few states and counties | As in the column before | Gap G12 (Ontario's for every province) |
| Most people a room holds (L16) | GB: the Regulatory Reform (Fire Safety) Order 2005 (England & Wales), the Fire (Scotland) Act 2005, Northern Ireland's 2010 regulations. IE: the Fire Services Act 1981. US: the fire code each **state or city** adopts. CA: the National Fire Code as each **province** adopts it. AU: the National Construction Code as each **state** adopts it. NZ: the Building Act 2004 | As in the column before | A pointer in the "i". No gap |
| Professional registration (`professional`) | Each profession's act and body: national in GB, IE, AU and NZ; **state** boards in the US; **provincial** orders in Canada | US states; CA provinces | A pointer. No gap |

### 3.10 Lists that are not law

The activity codes (L1 to L5), the currencies (L9) and the useful lives of assets (F8) come from statistics offices, ISO 4217 and a state asset schedule, not from a law. Research 25 holds their editions.

## 4. The gaps, with the ones this research adds

Research 26 names G1 to G12. This research adds:

- **G13** Canada: a provincial corporation's own fees are not held. (Its registration in another province where it works is the legal start CA3.)
- **G14** Canada: the provincial employer health taxes are not named in the "i".
- **G15** Sector orders above the national floor: Australia's modern awards (pay, overtime, breaks, holiday premiums), Ireland's Employment Regulation Orders and construction Sectoral Employment Order, the Agricultural Wages Orders of Scotland and Wales and Northern Ireland's board, and Quebec's decrees. The app names none, and an Australian staff card uses the national minimum wage where an award sets its own minimum rates.
- **G16** The US "i" on employee or in business does not say that some states apply a stricter test.
- **G18** The US product safety lines name no state's own rule beyond California's Proposition 65.
- **G20** The music licence is not named in the US and Canada.

Two points first thought to be gaps hold: Northern Ireland's least employers' liability cover is £5 million, as in Great Britain, and New Zealand's Fair Pay Agreements Act was repealed from 20 December 2023, so no fair pay agreement applies there.

## 5. Breaks in a working day, by country, state and province

Each rule below was read on its government's own page on 26 December 2026. A break is unpaid unless the row says paid. "In a row" means hours worked without a break. The two right-hand columns give the least break for a 6-hour and an 8-hour day.

### 5.1 By country

| Country | Maker and law | Rule for adults | 6:00 Hrs | 8:00 Hrs |
|---|---|---|---|---|
| GB | Working Time Regulations 1998 reg.12; Northern Ireland's 2016 regulations | 20 minutes once the day passes 6 hours, not at its start or end; under-18s 30 minutes over 4:30 hours | none | 20 |
| IE | Organisation of Working Time Act 1997 s.12 | 15 minutes over 4:30 hours; 30 over 6, the 15 counting towards it; a break at the end of the day does not count | 15 | 30 |
| US | No federal rule. A short break of 5 to 20 minutes that an employer gives is paid; a meal of 30 minutes or more is not (29 C.F.R. 785.18 and 785.19). The state sets any break (section 5.2) | by state | by state | by state |
| CA | Each province's and territory's act (section 5.3); the Canada Labour Code for federally regulated work | by province | by province | by province |
| AU | The modern award or agreement; the Fair Work Act sets none | most awards: 30 minutes over 5 hours | as the award says | as the award says |
| NZ | Employment Relations Act 2000 s.69ZD | 10 minutes paid from 2 hours, 30 unpaid over 4, another 10 paid over 6, a third 10 paid from 10 hours | 10 paid + 30 | 2 × 10 paid + 30 |

### 5.2 The 21 US states that set a break

| State | Law and page | Rule for adults | 6:00 Hrs | 8:00 Hrs |
|---|---|---|---|---|
| California | Labor Code s.512; Industrial Welfare Commission orders (DIR) | Meal 30 minutes over 5 hours (waived by agreement up to 6), a second over 10; rest 10 minutes paid per 4 hours or more than 2, none under 3:30 | 10 paid + 30 | 2 × 10 paid + 30 |
| Colorado | COMPS Order (CDLE, INFO #4) | Meal 30 minutes over 5 hours in a row; rest 10 minutes paid per 4 hours | 10 paid + 30 | 2 × 10 paid + 30 |
| Connecticut | Gen. Stat. s.31-51ii (CGA research report) | Meal 30 minutes for 7:30 hours in a row, after the first 2 and before the last 2 | none | 30 |
| Delaware | Code tit.19 s.707 (Division of Industrial Affairs) | Meal 30 minutes for 7:30 hours in a row, after the first 2 and before the last 2 | none | 30 |
| Illinois | One Day Rest in Seven Act (IDOL) | Meal 20 minutes for 7:30 hours, starting within the first 5; another 20 for 12 hours | none | 20 |
| Kentucky | KRS 337.355 and 337.365 (Education and Labor Cabinet) | Meal "a reasonable period" between the 3rd and 5th hour, no minutes set; rest 10 minutes paid per 4 hours | 10 paid + meal | 2 × 10 paid + meal |
| Maine | 26 M.R.S. s.601 (Maine Department of Labor) | 30 minutes, paid or unpaid, after 6 hours | none | 30 |
| Maryland, retail with 50 or more staff only | Healthy Retail Employee Act (Division of Labor and Industry) | 15 minutes for 4 to 6 hours in a row; 30 over 6; 15 more for each further 4 hours over 8 | 15 | 30 |
| Massachusetts | M.G.L. c.149 s.100 (Mass.gov) | Meal 30 minutes for more than 6 hours | none | 30 |
| Minnesota | Minn. Stat. ss.177.253 and 177.254, from 1 January 2026 (DLI) | Rest 15 minutes paid for every 4 hours in a row; meal 30 minutes for 6 hours or more in a row | 15 paid + 30 | 2 × 15 paid + 30 |
| Nebraska, assembly plants, workshops and mechanical work only | Rev. Stat. s.48-212 | Meal 30 minutes off the premises in each 8-hour shift | none | 30 |
| Nevada | NRS 608.019; NAC 608.145 (Labor Commissioner) | Meal 30 minutes for 8 hours in a row; rest 10 minutes paid from 3:30 hours, 2 from 7, 3 from 11 | 10 paid | 2 × 10 paid + 30 |
| New Hampshire | RSA 275:30-a | Meal 30 minutes after 5 hours in a row, unless the employee can eat while working | 30 | 30 |
| New York | Labor Law s.162 (NYSDOL) | Meal 30 minutes between 11:00 and 14:00 for a day over 6 hours; 20 more between 17:00 and 19:00 for a day from before 11:00 to after 19:00 | none | 30 |
| North Dakota | Admin. Code 46-02-07 (Department of Labor) | Meal 30 minutes for a shift over 5 hours when 2 or more staff are on duty; the employee may waive it | 30 | 30 |
| Oregon | OAR 839-020-0050 (BOLI) | Meal 30 minutes for 6 hours or more; rest 10 minutes paid per 4 hours | 2 × 10 paid + 30 | 2 × 10 paid + 30 |
| Rhode Island | Gen. Laws s.28-3-14 | Meal 20 minutes in a 6-hour shift, 30 in an 8-hour shift; not for an employer with fewer than 3 people on the shift | 20 | 30 |
| Tennessee | Code s.50-2-103(h) (Department of Labor) | 30 minutes for 6 hours in a row, not in the first hour | 30 | 30 |
| Vermont | 21 V.S.A. s.304 | "Reasonable opportunities" to eat and use the toilet; no minutes set | reasonable time | reasonable time |
| Washington | WAC 296-126-092 (L&I) | Meal 30 minutes over 5 hours, starting in the 2nd to 5th hour; rest 10 minutes paid per 4 hours, never more than 3 hours without | 10 paid + 30 | 2 × 10 paid + 30 |
| West Virginia | Code s.21-3-10a | Meal 20 minutes for 6 hours or more | 20 | 20 |

The other 29 states and DC set no break for adults; a break the employer gives follows the federal rule in section 5.1.

### 5.3 The 13 provinces and territories, and federal work

| Province or territory | Rule | 6:00 or 8:00 Hrs | 10:00 Hrs |
|---|---|---|---|
| Alberta | 30 minutes after the first 5 hours, paid or unpaid; two for 10 hours or more | 30 | 2 × 30 |
| British Columbia | 30 minutes for more than 5 hours in a row | 30 | 30 |
| Manitoba | 30 minutes after every 5 hours in a row | 30 | 30 |
| New Brunswick | 30 minutes after each 5 hours in a row (General Regulation 91-191 s.8) | 30 | 30 |
| Newfoundland and Labrador | 1 hour after each 5 hours in a row, unless a contract sets another (Labour Standards Act s.24) | 1 Hr | 1 Hr |
| Northwest Territories | 30 minutes after 5 hours in a row | 30 | 30 |
| Nova Scotia | 30 minutes; never more than 5 hours in a row without one | 30 | 30 |
| Nunavut | None in the Labour Standards Act | none | none |
| Ontario | 30 minutes in each 5 hours in a row, or two parts that add up to 30 by agreement (ESA 2000 s.20) | 30 | 30 |
| Prince Edward Island | 30 minutes every 5 hours in a row; paid if split | 30 | 30 |
| Quebec | 30 minutes after 5 hours in a row; paid if the worker must stay at the workstation (Act respecting labour standards s.79, CNESST) | 30 | 30 |
| Saskatchewan | 30 minutes within every 5 hours | 30 | 30 |
| Yukon | 30 minutes; no more than 5 hours in a row, or 6 on a day over 10 hours | 30 | 30 |
| Federally regulated work | 30 minutes in each 5 hours in a row, in one piece (Canada Labour Code) | 30 | 30 |

### 5.4 How the app works it out today

`breakRuleOf(country, subdivision)` in `legal/BreakRules.ts` holds every rule of 5.1 to 5.3, each with its page and the day it was read: the meal break's tiers (its least length is the longest tier the day reaches), its window (`within`, `notFirst`), the short rests and a further meal on a long day. The Legal Entity's state or province picks its own; a US state with none takes the federal sentences (no break); a Canadian place not chosen takes Ontario's. The Taskbook's break holds the meal (one time for everyone; at least the law's least for each Staff card's day; its From kept inside the window); the app lays the rests and a further meal near their hours (Workbook spec, "Breaks"). NZ's third rest from 10 hours and Alberta's second meal at 10 hours are in. Left in the "i" only: the GB under-18 rule (no age is held), and the conditions of Maryland (retail, 50 staff), Nebraska (assembly and mechanical work), North Dakota (2 on duty), Rhode Island (3 on the shift) and New York's second meal; they are laid as written.

## 6. The laws, on their official legislation sites

Each act, section or page below was opened on its government's own site on 26 December 2026.

| Country | Law | Official page |
|---|---|---|
| GB | Value Added Tax Act 1994 | https://www.legislation.gov.uk/ukpga/1994/23/contents |
| GB | Company, Limited Liability Partnership and Business (Names and Trading Disclosures) Regulations 2015 | https://www.legislation.gov.uk/uksi/2015/17/made |
| GB | Working Time Regulations 1998, reg.12 | https://www.legislation.gov.uk/uksi/1998/1833/regulation/12 |
| GB (NI) | Working Time Regulations (Northern Ireland) 2016 | https://www.legislation.gov.uk/nisr/2016/49/body |
| GB (NI) | Employer's Liability (Defective Equipment and Compulsory Insurance) (Northern Ireland) Order 1972 | https://www.legislation.gov.uk/nisi/1972/963 |
| GB (NI) | Employer's Liability (Compulsory Insurance) Regulations (Northern Ireland) 1999 | https://www.legislation.gov.uk/nisr/1999/448/contents/made |
| GB (NI) | Agricultural Wages (Regulation) (Northern Ireland) Order 1977, and the Board's orders | https://www.legislation.gov.uk/nisi/1977/2151/article/4 ; https://www.daera-ni.gov.uk/articles/awb-agricultural-rates-pay-orders-and-reports |
| GB | Data Protection (Charges and Information) Regulations 2018 | https://www.legislation.gov.uk/uksi/2018/480/pdfs/uksi_20180480_en.pdf |
| GB (Scotland) | Disclosure (Scotland) Act 2020 | https://www.legislation.gov.uk/asp/2020/13/introduction/enacted |
| GB | Copyright, Designs and Patents Act 1988 | https://www.legislation.gov.uk/ukpga/1988/48 |
| IE | Companies Act 2014, s.343 | https://revisedacts.lawreform.ie/eli/2014/act/38/section/343/revised/en/html |
| IE | S.I. No. 110/2019 (beneficial ownership) | https://www.irishstatutebook.ie/eli/2019/si/110/ |
| IE | Organisation of Working Time Act 1997, ss.12, 19 and 21 | https://revisedacts.lawreform.ie/eli/1997/act/20/section/12/revised/en/html ; https://revisedacts.lawreform.ie/eli/1997/act/20/section/19/revised/en/html ; https://revisedacts.lawreform.ie/eli/1997/act/20/section/21/revised/en/html |
| IE | Hallmarking Act 1981 | https://www.irishstatutebook.ie/eli/1981/act/18/enacted/en/html |
| IE | Liability for Defective Products Act 1991 | https://www.irishstatutebook.ie/eli/1991/act/28/enacted/en/print.html |
| IE | National Vetting Bureau (Children and Vulnerable Persons) Act 2012 | https://www.irishstatutebook.ie/eli/2012/act/47/enacted/en/html |
| IE | Fire Services Act 1981 | https://www.irishstatutebook.ie/eli/1981/act/30/enacted/en/print |
| US | 29 U.S.C. s.218 (state laws that do more) | https://www.law.cornell.edu/uscode/text/29/218 |
| US (New York) | Publication of a new LLC (LLC Law s.206) | https://dos.ny.gov/certificate-publication-domestic-limited-liability-company-0 |
| US (California) | The ABC test, Labor Code ss.2775 to 2787 | https://www.dir.ca.gov/dlse/faq_independentcontractor.htm |
| US (California) | Proposition 65: warnings by a business with 10 or more employees | https://www.p65warnings.ca.gov/business-resources/frequently-asked-questions-businesses |
| CA | Canada Business Corporations Act, s.263 | https://laws-lois.justice.gc.ca/eng/acts/C-44/section-263.html |
| CA | Excise Tax Act, s.148 (small supplier) | https://laws-lois.justice.gc.ca/eng/acts/E-15/section-148.html |
| CA (Quebec) | Act respecting collective agreement decrees (CQLR c. D-2) | https://www.legisquebec.gouv.qc.ca/en/document/cs/d-2 |
| AU | Fair Work Act 2009 (ss.15AA and 87) | https://www.legislation.gov.au/C2009A00028/latest/text |
| AU | A New Tax System (Goods and Services Tax) Act 1999 | https://www.legislation.gov.au/C2004A00446/2024-12-11/text |
| NZ | Employment Relations Act 2000, s.69ZD | https://www.legislation.govt.nz/act/public/2000/0024/latest/DLM1940671.html |
| NZ | Companies Act 1993, s.214 | https://www.legislation.govt.nz/act/public/1993/0105/latest/DLM321131.html |
| NZ | Shop Trading Hours Act 1990 | https://www.legislation.govt.nz/act/public/1990/57/en/latest/ |
| NZ | Building Act 2004 | https://www.legislation.govt.nz/act/public/2004/72/en/latest/ |
| GB | Finance Act 1998 Sch. 18 | https://www.legislation.gov.uk/ukpga/1998/36/schedule/18 |
| GB | Income Tax (Pay As You Earn) Regulations 2003 | https://www.legislation.gov.uk/uksi/2003/2682/body |
| GB | Social Security Contributions and Benefits Act 1992 | https://www.legislation.gov.uk/ukpga/1992/4/pdfs/ukpga_19920004_310320_en.pdf |
| GB | National Minimum Wage Act 1998 | https://www.legislation.gov.uk/ukpga/1998/39 |
| GB | Banking and Financial Dealings Act 1971, Sch. 1 | https://www.legislation.gov.uk/ukpga/1971/80/schedule/1 |
| GB (Scotland) | St Andrew's Day Bank Holiday (Scotland) Act 2007 | https://www.legislation.gov.uk/asp/2007/2/section/1 |
| GB | Employers' Liability (Compulsory Insurance) Act 1969 | https://www.legislation.gov.uk/ukpga/1969/57 |
| GB | Health and Safety at Work etc. Act 1974 | https://www.legislation.gov.uk/ukpga/1974/37/2024-10-14 |
| GB | Consumer Protection Act 1987 | https://www.legislation.gov.uk/ukpga/1987/43 |
| GB | General Product Safety Regulations 2005 | https://www.legislation.gov.uk/uksi/2005/1803/pdfs/uksiem_20051803_en.pdf |
| GB | Data Protection Act 2018, s.123 | https://www.legislation.gov.uk/ukpga/2018/12/section/123 |
| GB | Sunday Trading Act 1994 | https://www.legislation.gov.uk/ukpga/1994/20/schedule/1 |
| GB | Regulatory Reform (Fire Safety) Order 2005 | https://www.legislation.gov.uk/uksi/2005/1541/contents |
| GB (Scotland) | Fire (Scotland) Act 2005 | https://www.legislation.gov.uk/asp/2005/5/enacted |
| GB (NI) | Shops (Sunday Trading &c.) (Northern Ireland) Order 1997 | https://www.legislation.gov.uk/nisi/1997/2779 |
| GB (NI) | Fire Safety Regulations (Northern Ireland) 2010 | https://www.legislation.gov.uk/nisr/2010/325/made?view=plain |
| GB (NI) | Safeguarding Vulnerable Groups (Northern Ireland) Order 2007 | https://www.legislation.gov.uk/nisi/2007/1351/2007-05-17 |
| IE | Value-Added Tax Consolidation Act 2010 | https://revisedacts.lawreform.ie/eli/2010/act/31/revised/en/html |
| IE | National Minimum Wage Act 2000 | https://revisedacts.lawreform.ie/eli/2000/act/5/revised/en/html |
| IE | Consumer Rights Act 2022, Part 5 (information and cancellation, ss.110 to 121) | https://www.irishstatutebook.ie/eli/2022/act/37/enacted/en/print |
| IE | Social Welfare Consolidation Act 2005 | https://revisedacts.lawreform.ie/eli/2005/act/26/revised/en/html |
| US | 26 U.S.C. s.6109 | https://www.law.cornell.edu/uscode/text/26/6109 |
| US | 5 U.S.C. s.6103 | https://www.law.cornell.edu/uscode/text/5/6103 |
| US | 15 U.S.C. s.6501 (COPPA) | https://uscode.house.gov/view.xhtml?req=granuleid%3AUSC-prelim-title15-section6501&edition=prelim |
| US | Consumer Product Safety Act; CPSIA | https://www.cpsc.gov/s3fs-public/pdfs/blk_pdf_cpsa.pdf ; https://www.cpsc.gov/s3fs-public/cpsia.pdf |
| US (Denver, Seattle) | City minimum wages | https://www.denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Auditors-Office/Denver-Labor/Citywide-Minimum-Wage ; https://www.seattle.gov/laborstandards/ordinances/minimum-wage |
| CA | Criminal Records Act, s.6.3 (vulnerable sector) | https://laws-lois.justice.gc.ca/eng/acts/C-47/section-6.3.html |
| CA (BC) | Overtime after 8 hours a day and 40 a week; PST 7%; employer health tax | https://www2.gov.bc.ca/gov/content/employment-business/employment-standards-advice/employment-standards/hours/overtime-pay ; https://www2.gov.bc.ca/gov/content/taxes/sales-taxes/pst ; https://www2.gov.bc.ca/gov/content/taxes/employer-health-tax/employer-health-tax-overview |
| CA (MB, NL, QC) | Employer health taxes | https://www.gov.mb.ca/finance/taxation/taxes/payroll.html ; https://www.gov.nl.ca/fin/tax-programs-incentives/business/education/ ; https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/calculating-source-deductions-and-contributions/employer-contribution-to-the-health-services-fund/health-services-fund-contribution-what-you-need-to-know/ |
| AU | Corporations Act 2001 | https://www.legislation.gov.au/Series/C2004A00818 |
| AU | Superannuation Guarantee (Administration) Act 1992 | https://www.legislation.gov.au/Series/C2004A04402 |
| AU | Model WHS laws, in force everywhere but Victoria | https://www.safeworkaustralia.gov.au/law-and-regulation/model-whs-laws |
| NZ | Holidays Act 2003 | https://www.legislation.govt.nz/act/public/2003/129/en/latest/ |
| NZ | Employment Leave Act 2026 (replaces the Holidays Act on 6 August 2028) | https://www.employment.govt.nz/news-and-updates/employment-leave-act-2026 |
| NZ | Minimum Wage Act 1983; KiwiSaver Act 2006; Fair Trading Act 1986; Children's Act 2014 | https://legislation.govt.nz/act/public/1983/115/en/latest/ ; https://www.legislation.govt.nz/act/public/2006/40/en/2018-04-01/ ; https://www.legislation.govt.nz/act/public/1986/121/en/latest/ ; https://www.legislation.govt.nz/act/public/2014/0040/latest/whole.html |
| NZ | ACC restricts suing for personal injury | https://mbie.govt.nz/cross-government-functions/regulatory-stewardship/regulatory-systems/accident-compensation-regulatory-system |
| EU | General Product Safety Regulation 2023/988 | https://eur-lex.europa.eu/eli/reg/2023/988/2026-05-29/eng |
| GB | Corporation Tax Act 2009 | https://www.legislation.gov.uk/ukpga/2009/4/contents |
| GB | Hallmarking Act 1973 | https://www.legislation.gov.uk/ukpga/1973/43/enacted |
| GB | Consumer Contracts (Information, Cancellation and Additional Charges) Regulations 2013, regs.28 and 30 (14 days) | https://www.legislation.gov.uk/uksi/2013/3134/regulation/30/made?view=plain |
| GB | Toys (Safety) Regulations 2011 (importer details from the EEA until 31 December 2027) | https://www.gov.uk/government/publications/toys-safety-regulations-2011/toys-safety-regulations-2011-great-britain |
| AU | Privacy Act 1988 | https://www.legislation.gov.au/C2004A03712/latest/details |
| CA | Canada Consumer Product Safety Act | https://laws-lois.justice.gc.ca/eng/acts/c-1.68/page-1.html |
| US | 26 U.S.C. s.3111 (employer FICA); s.3301 (FUTA) | https://www.law.cornell.edu/uscode/text/26/3111 ; https://www.law.cornell.edu/uscode/text/26/3301 |
| US | 29 U.S.C. s.206 (minimum wage); s.207 (overtime) | https://www.law.cornell.edu/uscode/text/29/206 ; https://www.law.cornell.edu/uscode/text/29/207 |
| EU | VAT Directive 2006/112/EC | https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32006L0112 |
| EU | General Data Protection Regulation 2016/679 | https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng |
| EU | Consumer Rights Directive 2011/83/EU | https://eur-lex.europa.eu/eli/dir/2011/83/oj |
| EU | Working Time Directive 2003/88/EC | https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=celex%3A32003L0088 |

## 7. Sources

All opened on 26 December 2026.

- Corporations Canada (2026) *Provincial registration of federal business corporations*. Available at: https://ised-isde.canada.ca/site/corporations-canada/en/node/168 (Accessed: 26 December 2026).
- Business.gov.au (2026) *Payroll tax*. Available at: https://business.gov.au/finance/tax/payroll-tax (Accessed: 26 December 2026).
- Business Wales (2026) *Non-domestic rates: small business rates relief*. Available at: https://businesswales.gov.wales/non-domestic-rates-small-business-rates-relief (Accessed: 26 December 2026).
- Department of Industrial Relations, California (n.d.) *Overtime: frequently asked questions*. Available at: https://www.dir.ca.gov/dlse/faq_overtime.htm (Accessed: 26 December 2026).
- Department for Business and Trade (2026) *Social care negotiating bodies and Fair Pay Agreements*. Available at: https://www.gov.uk/government/publications/employment-rights-bill-factsheets/social-care-negotiating-bodies-and-fair-pay-agreements (Accessed: 26 December 2026).
- Employment New Zealand (2023) *The repeal of Fair Pay Agreements legislation*. Available at: https://www.employment.govt.nz/news-and-updates/the-repeal-of-fair-pay-agreements-legislation (Accessed: 26 December 2026).
- Fair Work Ombudsman (n.d.) *About awards*. Available at: https://www.fairwork.gov.au/employment-conditions/awards/about-awards (Accessed: 26 December 2026).
- HSENI (n.d.) *Employers' Liability Compulsory Insurance*. Available at: https://hseni.gov.uk/node/625 (Accessed: 26 December 2026).
- Labour Court (2026) *Employment Regulation Orders*. Available at: https://labourcourt.ie/en/industrial-relations/employment-regulation-orders/ (Accessed: 26 December 2026).
- Legal Information Institute, Cornell Law School (n.d.) *29 U.S. Code s.218: Relation to other laws*. Available at: https://www.law.cornell.edu/uscode/text/29/218 (Accessed: 26 December 2026).
- mygov.scot (2026) *Reliefs you may be able to get*. Available at: https://www.mygov.scot/non-domestic-rates-relief/reliefs-available (Accessed: 26 December 2026).
- NI Business Info (2026) *Rate support schemes extended for 2026-27*. Available at: https://www.nibusinessinfo.co.uk/content/rate-support-schemes-extended-2026-27 (Accessed: 26 December 2026).
- Office of the Australian Information Commissioner (n.d.) *Small business*. Available at: https://www.oaic.gov.au/privacy/privacy-for-organisations/small-business (Accessed: 26 December 2026).
- Ontario Ministry of Finance (n.d.) *Employer Health Tax (EHT): tax exemption*. Available at: https://www.ontario.ca/document/employer-health-tax-eht/tax-exemption (Accessed: 26 December 2026).
- Scottish Government (2026) *The Agricultural Wages (Scotland) Order (No. 73) 2026*. Available at: https://www.gov.scot/publications/agricultural-wages-scotland-order-no-73-2026/pages/1/ (Accessed: 26 December 2026).
- Welsh Government (2026) *Agricultural minimum wage changes from 1 April 2026*. Available at: https://www.gov.wales/agricultural-wages-minimum-rates-pay (Accessed: 26 December 2026).
- Workplace Relations Commission (n.d.) *Sectoral Employment Orders*. Available at: https://workplacerelations.ie/en/what_you_should_know/hours-and-wages/sectoral%20employment%20orders/ (Accessed: 26 December 2026).

- California Department of Industrial Relations (n.d.) *Meal periods*. Available at: https://www.dir.ca.gov/dlse/faq_mealperiods.htm (Accessed: 26 December 2026).
- California Department of Industrial Relations (n.d.) *Rest periods*. Available at: https://www.dir.ca.gov/dlse/faq_RestPeriods.htm (Accessed: 26 December 2026).
- CNESST (n.d.) *Time worked, breaks and 3-hour indemnity*. Available at: https://www.cnesst.gouv.qc.ca/en/working-conditions/work-schedule-and-termination-employment/work-schedule/presence-work-breaks-and-weekly-rest-period (Accessed: 26 December 2026).
- Colorado Department of Labor and Employment (2025) *INFO #4: Meal and rest periods*. Available at: https://cdle.colorado.gov/sites/cdle/files/info_%234_meal_and_rest_periods_09.15.25.pdf (Accessed: 26 December 2026).
- Connecticut General Assembly, Office of Legislative Research (1998) *Part-time employment; lunch breaks*. Available at: https://www.cga.ct.gov/PS98/rpt/olr/htm/98-R-1197.htm (Accessed: 26 December 2026).
- Delaware Division of Industrial Affairs (n.d.) *Are meal breaks required in Delaware?*. Available at: https://industrialaffairs.delaware.gov/en-us/knowledgebase-employee/are-meal-breaks-required-in-delaware (Accessed: 26 December 2026).
- Employment New Zealand (n.d.) *Rest and breaks*. Available at: https://employment.govt.nz/pay-and-hours/hours-and-breaks/rest-and-breaks (Accessed: 26 December 2026).
- Fair Work Ombudsman (n.d.) *Breaks*. Available at: https://www.fairwork.gov.au/employment-conditions/hours-of-work-breaks-and-rosters/breaks (Accessed: 26 December 2026).
- Government of Alberta (n.d.) *Hours of work and rest*. Available at: https://www.alberta.ca/hours-work-rest (Accessed: 26 December 2026).
- Government of British Columbia (n.d.) *Hours of work*. Available at: https://www2.gov.bc.ca/gov/content/employment-business/employment-standards-advice/employment-standards/hours (Accessed: 26 December 2026).
- Government of Canada (n.d.) *Breaks and rest period: federally regulated workplaces*. Available at: https://www.canada.ca/en/services/jobs/workplace/federal-labour-standards/work-hours/breaks-rest-period.html (Accessed: 26 December 2026).
- Government of Manitoba (n.d.) *Hours of work and breaks*. Available at: https://gov.mb.ca/labour/standards/print,doc,hours-and-breaks,factsheet.html (Accessed: 26 December 2026).
- Government of Nova Scotia (n.d.) *Breaks, period of rest*. Available at: https://novascotia.ca/lwd/employmentrights/hours.asp (Accessed: 26 December 2026).
- Government of Nunavut (n.d.) *Labour Standards Act*. Available at: https://gov.nu.ca/sites/default/files/labour_standards_act.pdf (Accessed: 26 December 2026).
- Government of Ontario (n.d.) *Your guide to the Employment Standards Act: hours of work*. Available at: https://www.ontario.ca/document/your-guide-employment-standards-act-0/hours-work (Accessed: 26 December 2026).
- Government of Prince Edward Island (n.d.) *Breaks: meal and rest periods*. Available at: https://www.princeedwardisland.ca/en/information/workforce-and-advanced-learning/breaks-meal-and-rest-periods (Accessed: 26 December 2026).
- Government of Saskatchewan (n.d.) *Work schedules and breaks*. Available at: https://www.saskatchewan.ca/business/employment-standards/work-schedules-modified-work-arrangements-and-permits/work-schedules-and-breaks (Accessed: 26 December 2026).
- Government of the Northwest Territories (n.d.) *Employment standards fact sheet*. Available at: https://www.ece.gov.nt.ca/en/content/employment-standards-fact-sheet (Accessed: 26 December 2026).
- Government of Yukon (n.d.) *Employment standards: general fact sheet*. Available at: https://yukon.ca/sites/yukon.ca/files/cs/cs-general-fact-sheet-employment-standards.pdf (Accessed: 26 December 2026).
- GOV.UK (n.d.) *Rest breaks at work*. Available at: https://www.gov.uk/rest-breaks-work/exceptions (Accessed: 26 December 2026).
- House of Assembly Newfoundland and Labrador (n.d.) *Labour Standards Act*. Available at: https://assembly.nl.ca/Legislation/sr/statutes/l02.htm (Accessed: 26 December 2026).
- Illinois Department of Labor (n.d.) *One Day Rest in Seven Act: FAQ*. Available at: https://labor.illinois.gov/faqs/odrisa-faq.html (Accessed: 26 December 2026).
- Kentucky Education and Labor Cabinet (n.d.) *Wages and hours*. Available at: https://elc.ky.gov/workplace-standards/Pages/Wages-and-Hours.aspx (Accessed: 26 December 2026).
- Kentucky General Assembly (n.d.) *KRS 337.365 Rest periods for employees*. Available at: https://apps.legislature.ky.gov/law/statutes/statute.aspx?id=49845 (Accessed: 26 December 2026).
- Maine Department of Labor (n.d.) *Frequently asked questions*. Available at: https://www.maine.gov/labor/labor_laws/faq/index.shtml (Accessed: 26 December 2026).
- Maryland Division of Labor and Industry (n.d.) *Shift breaks: the Healthy Retail Employee Act FAQs*. Available at: https://www.dllr.state.md.us/labor/wages/essretailfaqs.shtml (Accessed: 26 December 2026).
- Mass.gov (n.d.) *Breaks and time off*. Available at: https://www.mass.gov/guides/breaks-and-time-off (Accessed: 26 December 2026).
- Minnesota Department of Labor and Industry (2025) *New minimum-wage rates, changes to meal and rest break laws take effect Jan. 1, 2026*. Available at: https://www.dli.mn.gov/news/new-minimum-wage-rates-changes-meal-and-rest-break-laws-take-effect-jan-1-2026 (Accessed: 26 December 2026).
- Nebraska Legislature (n.d.) *Revised Statute 48-212*. Available at: https://nebraskalegislature.gov/laws/statutes.php?statute=48-212 (Accessed: 26 December 2026).
- Nevada Office of the Labor Commissioner (2023) *Meals and rest periods*. Available at: https://labor.nv.gov/uploadedFiles/labornvgov/content/Employer/Meals%20and%20Rest%20Periods%2011.2023.pdf (Accessed: 26 December 2026).
- New Hampshire General Court (n.d.) *RSA 275:30-a*. Available at: https://gc.nh.gov/rsa/html/XXIII/275/275-mrg.htm (Accessed: 26 December 2026).
- New York State Department of Labor (n.d.) *Guidelines for meal periods*. Available at: https://dol.ny.gov/ls443-guidelines-meal-periods (Accessed: 26 December 2026).
- North Dakota Department of Labor and Human Rights (n.d.) *Wage and hour FAQ*. Available at: https://www.nd.gov/labor/wage-and-hour-faq (Accessed: 26 December 2026).
- Oregon Bureau of Labor and Industries (n.d.) *Meals and breaks*. Available at: https://www.oregon.gov/boli/workers/Pages/meals-and-breaks.aspx (Accessed: 26 December 2026).
- Rhode Island General Assembly (n.d.) *Gen. Laws s.28-3-14*. Available at: https://webserver.rilegislature.gov/Statutes/TITLE28/28-3/28-3-14.htm (Accessed: 26 December 2026).
- Tennessee Department of Labor and Workforce Development (n.d.) *Wages and breaks*. Available at: https://www.tn.gov/workforce/employees/labor-laws/labor-laws-redirect/wages-breaks.html (Accessed: 26 December 2026).
- U.S. Department of Labor (n.d.) *Breaks and meal periods*. Available at: https://www.dol.gov/node/21820 (Accessed: 26 December 2026).
- Vermont General Assembly (n.d.) *21 V.S.A. s.304*. Available at: https://legislature.vermont.gov/statutes/section/21/005/00304 (Accessed: 26 December 2026).
- Washington State Department of Labor & Industries (n.d.) *Rest breaks, meal periods and schedules*. Available at: https://lni.wa.gov/workers-rights/workplace-policies/rest-breaks-meal-periods-and-schedules (Accessed: 26 December 2026).
- West Virginia Legislature (n.d.) *Code s.21-3-10a*. Available at: https://code.wvlegislature.gov/pdf/21-3-10A/ (Accessed: 26 December 2026).
- WorkSafeNB (n.d.) *Food and rest period: effect of short break*. Available at: https://www.worksafenb.ca/policy-and-legal/legal/interpretations/food-rest-period-effect-of-short-break (Accessed: 26 December 2026).
