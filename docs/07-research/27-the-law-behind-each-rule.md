# 27. The law behind each rule

Status: **research**, written 2026-12-26. For every rule, option and behaviour the app rests on a law for, the body that makes it, the law (act and section, or order), the place inside the country where another body makes it instead, what the app holds today, and the gap. Asked by the owner on 2026-12-26 (22:57 UTC+2): "Every law that the app uses to back up its options and behaviours, needs to be found. If a federal law does not cover it, then should check which one covers it. The same process should apply to the other countries that the app covers." And (23:01 UTC+2): "Or just check direct what shape that law. May it is something else (Union, etc)."

Related: Research 25 (each figure and its dates: the rows F1 to F21 and L1 to L18 named here), Research 26 (the levels of government in each country, and the gaps G1 to G12), Questions 10 (the legal starts and suggestions). The figures themselves live in Research 25 and are not repeated here.

## 1. How the research was done

**In the app.** Every rule in `src/framework/engine/legal/` on main at `68a1cb74`: the 20 legal starts of `LegalStarts.ts` (GB1 to GB10, IE2 and IE3, US1 to US10, CA1 and CA2, AU1 and AU2, NZ1 and NZ2), the suggestions of `LegalSuggestions.ts` (VAT and GST, professional registration, product safety, hallmarks, zero rates, product liability, children online, working with children, professional indemnity, public liability, GB13, GB18, GB11, GB17, the right to cancel, digital VAT, the fees, the US state lines), the figures of `LegalFigures.ts` and the lists of Research 25.

**At the source.** Each rule was traced to the body that makes it, read on that body's own page, without assuming that a national law sits above a regional one. The bodies found are of eight kinds (section 2). Section 5 lists the official page of each act that was opened, and the acts still to open.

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
| US2 to US4, US10: formation, publication, yearly reports, fixed yearly taxes | **Each state's** legislature: its LLC and corporation acts (New York's LLC Law s.206 for publication; California's $800 yearly tax) | No federal law: 50 states and DC | Held for the state of formation (`UsStates.ts`). Gap G11: a business that works in another state registers there too, and the app holds only the state of formation |
| CA1, CA2: incorporation, yearly return | Parliament: the Canada Business Corporations Act s.263, for a federal corporation; each province's business corporations act for a provincial one | A federal corporation also registers in each province where it carries on business; Corporations Canada registers it in Ontario, Nova Scotia and Newfoundland and Labrador at the same time, and in the others the founder registers it | Federal fees held. **Gap G13 (new):** the provincial registration of a federal corporation, and the fees of a provincial corporation, are not held |
| AU1, AU2: registration, yearly review | Commonwealth Parliament: the Corporations Act 2001 | One rule | Held. No gap |
| NZ1, NZ2: incorporation, yearly return | Parliament: the Companies Act 1993 s.214 | One rule | Held. No gap |

### 3.2 Tax on sales and on profit

| Rule | Maker and law | Where another body makes it | App today and gap |
|---|---|---|---|
| VAT or GST registration threshold and standard rate (F1, F12) | GB: UK Parliament, the Value Added Tax Act 1994 Sch. 1. IE: the **EU** VAT Directive 2006/112/EC, written into the VAT Consolidation Act 2010. CA: Parliament, the Excise Tax Act (the $30,000 small supplier). AU: the A New Tax System (Goods and Services Tax) Act 1999 s.23-15. NZ: the Goods and Services Tax Act 1985 s.51 | GB: Northern Ireland follows EU VAT rules for goods. CA: the HST provinces, and the provincial sales taxes of British Columbia, Saskatchewan and Manitoba, and Quebec's QST, made by each province | Held nationally. Gap G2: Canada holds the 5% GST only |
| US sales tax (`US-sales-tax`) | **Each state's** legislature, with counties and cities adding their own; registration where sales pass the state's threshold | No federal sales tax | Held by state of formation; the threshold in another state is not held (G11) |
| Zero rates: children's clothing, books and e-publications (`GB-zero-rate`, `IE-zero-rate`, `GB-e-publications`) | GB: the VAT Act 1994 Sch. 8 (Groups 3 and 16). IE: the EU Directive's reduced rates list, written into the VAT Consolidation Act 2010 Sch. 2 | One rule each | Held. No gap |
| Digital sales abroad (`-digital-vat`, L18) | The **EU**: the One Stop Shop (Directive 2006/112/EC as changed by Directive 2017/2455), with the €10,000 EU-wide threshold | One rule for the EU | Held for GB and IE sellers. No gap |
| Tax on profit (L17, the "i") | GB: UK Parliament, with the **Scottish Parliament** setting income tax rates on earnings. US: federal and **state** income taxes. CA: federal and **provincial** rates; Quebec its own return. IE, AU, NZ: national | As in the column before | The founder types the rate. Gap G7 (Scotland) |

### 3.3 What an employer pays on top of pay

| Rule | Maker and law | Where another body makes it | App today and gap |
|---|---|---|---|
| Employer's National Insurance, PRSI, FICA, CPP and EI, super, KiwiSaver (L17, the "i") | GB: the Social Security Contributions and Benefits Act 1992. IE: the Social Welfare Consolidation Act 2005. US: 26 U.S.C. ss.3111 and 3301. CA: the Canada Pension Plan and the Employment Insurance Act. AU: the Superannuation Guarantee (Administration) Act 1992. NZ: the KiwiSaver Act 2006 | US: each **state's** unemployment tax and workers' compensation law. CA: **Quebec's** QPP and QPIP; each province's workers' compensation board; **employer health taxes** in Ontario (the first $1,000,000 of Ontario pay exempt each year for eligible employers), British Columbia, Manitoba, Newfoundland and Labrador and Quebec. AU: each **state's** payroll tax, paid where the workers are, and its workers' compensation. NZ: ACC levies, national | The founder types the on-cost rate; the "i" names the national charge. Gaps G3 (Quebec), G8 (Australian states). **Gap G14 (new):** the "i" names no provincial employer health tax |

### 3.4 Pay, working time, breaks and holidays

| Rule | Maker and law | Where another body makes it | App today and gap |
|---|---|---|---|
| Minimum wage (F7) | GB: the National Minimum Wage Act 1998, UK-wide. IE: the National Minimum Wage Act 2000. US: the FLSA, 29 U.S.C. s.206; s.218(a) keeps every higher state or local minimum. CA: each **province's** act; the Canada Labour Code for federally regulated work. AU: the Fair Work Act 2009 (the annual wage review). NZ: the Minimum Wage Act 1983 | **Sector orders above the floor:** AU modern awards (each award's rates for its industry); IE Employment Regulation Orders (contract cleaning, security, early years) and the Sectoral Employment Order for construction; GB the Agricultural Wages Orders of Scotland and Wales, and Northern Ireland's Agricultural Wages Board; Quebec's collective agreement decrees. US: **city** minimum wages (for example Denver, Seattle) | National, state and provincial floors held. **Gap G15 (new):** no sector order is named; an Australian staff card uses the national minimum where an award almost always sets more |
| Least paid leave a year (F13) | GB: the Working Time Regulations 1998 (Great Britain) and the Working Time Regulations (Northern Ireland) 2016. IE: the Organisation of Working Time Act 1997 s.19, writing in the EU Working Time Directive 2003/88/EC. US: no federal or state law sets paid vacation. CA: each **province's** act. AU: the Fair Work Act s.87. NZ: the Holidays Act 2003 s.16 | GB: Northern Ireland's own regulations, with the same 5.6 weeks. CA: provinces differ (two or three weeks to start) | Gap G1: Ontario's for every province |
| Overtime week and rate (F14) | US: the FLSA, 29 U.S.C. s.207, 40 hours; s.218(a) keeps every state rule that is better for the worker. CA: each **province's** act. AU: **awards** set overtime; the Fair Work Act sets none. GB, IE, NZ: no law sets an overtime rate | US: **California** pays 1.5 times after 8 hours in a day and double after 12; other states set daily overtime too. CA: Ontario 44 hours, most others 40, some with a daily limit | Gaps G1 and G10; AU awards (G15) |
| Breaks in a day (F15) | GB: the Working Time Regulations 1998 reg.12 (Great Britain), Northern Ireland's 2016 regulations. IE: the Organisation of Working Time Act s.12. US: **states only**; federal law sets none. CA: each **province's** act. AU: **awards**; the Fair Work Act sets none. NZ: the Employment Relations Act 2000 s.69ZD | Taken from the breaks proposal: 21 US states require a meal break for adults; each of the 13 provinces and territories has its own rule | Gaps G1, G5 and G10, answered by the breaks proposal |
| Pay for a public holiday worked (F16) | CA: each **province's** act. NZ: the Holidays Act 2003 s.50. AU: **awards** set the penalty rate. GB, IE: no premium in law (IE: a paid day off, a day's pay or an extra day's leave, s.21) | CA by province; AU by award | Gap G1 (Ontario's for every province); AU award premiums not held (G15) |
| Public holidays (L10) | GB: the Banking and Financial Dealings Act 1971, with the **Scottish** St Andrew's Day Bank Holiday Act 2007 and Northern Ireland's own days. IE: the Organisation of Working Time Act Sch. 2. US: 5 U.S.C. s.6103, for federal staff only; **states** set their own. CA: each **province's** act. AU: each **state's** Holidays Act. NZ: the Holidays Act s.44, with regional anniversary days | As in the column before | Held by nation, province and state. No gap |
| Employee or in business (L12) | GB: the tax and employment tests, UK-wide. IE: Revenue's code of practice. US: the IRS common-law test and the DOL's economic reality test, with **state** tests such as California's ABC test (Labor Code s.2775). CA: the CRA's test; Revenu Québec in Quebec. AU: the Fair Work Act s.15AA. NZ: the Employment Relations Act s.6 | US states; Quebec | One national page each. **Gap G16 (new):** the US "i" does not say that some states apply a stricter test |

### 3.5 Safety at work and the employer's insurance

| Rule | Maker and law | Where another body makes it | App today and gap |
|---|---|---|---|
| Employers' liability insurance (GB11, F17) | **Great Britain**: the Employers' Liability (Compulsory Insurance) Act 1969. **Northern Ireland**: the Employer's Liability (Defective Equipment and Compulsory Insurance) (Northern Ireland) Order 1972 and the Employer's Liability (Compulsory Insurance) Regulations (Northern Ireland) 1999 | Northern Ireland's own law, with the same £5 million least cover (HSENI) | Held for the UK; the figure holds in Northern Ireland. Gap G5 is only the law's name in the "i" |
| Workers' compensation | US: each **state's** law. CA: each **province's** board. AU: each **state's** scheme. NZ: ACC, national. IE: none compulsory | As in the column before | Not held as a suggestion. Part of G8 |
| Safety at work | GB: the Health and Safety at Work etc. Act 1974 (Great Britain); the 1978 Order in Northern Ireland. AU: the **model** WHS laws passed by each state; Victoria's own act. Others: national acts | As in the column before | Not held as a rule. No gap for the app's rules |

### 3.6 Selling to consumers

| Rule | Maker and law | Where another body makes it | App today and gap |
|---|---|---|---|
| The right to cancel (F20, `-cancel-digital`, `-cancel-service`) | GB: the Consumer Contracts (Information, Cancellation and Additional Charges) Regulations 2013, UK-wide. IE: the **EU** Consumer Rights Directive 2011/83/EU, written into the Consumer Rights Act 2022. US: the FTC's Cooling-Off Rule, 16 CFR Part 429, for sales away from the seller's place, with **state** laws adding more. CA: each **province's** consumer protection act. AU: the Australian Consumer Law (a Commonwealth schedule that each state applies). NZ: the Fair Trading Act 1986, uninvited direct sales | US states; CA provinces | Held for GB and IE; the US, CA, AU and NZ rules are cited in `Sources.ts`. No new gap |
| Hallmarks (F19) | GB: the Hallmarking Act 1973, UK-wide. IE: the Hallmarking Act 1981 | One rule each | Held. No gap |
| Product liability (`product-liability`) | GB: the Consumer Protection Act 1987 Part 1 (Great Britain) and the 1987 Order (Northern Ireland). IE: the Liability for Defective Products Act 1991, from the **EU** directive. US: **state** law. CA: **provincial** law, and Quebec's Civil Code. AU: the Australian Consumer Law Part 3-5. NZ: the Fair Trading Act and negligence, with ACC cover in place of injury claims | US states; CA provinces | One sentence for every country. **Gap G17 (new):** in New Zealand, ACC covers injuries and bars claims for them, so the sentence's "harm" is mostly damage to property there |
| Public liability, professional indemnity (`public-liability`, `professional-indemnity`) | No law makes them compulsory for a small business, except where a licence or a professional body asks for them | Licences by council (GB, IE, NZ), state (US, AU) or province (CA) | Suggested by activity. No gap |

### 3.7 Product safety

| Rule | Maker and law | Where another body makes it | App today and gap |
|---|---|---|---|
| Product safety by kind (L11, F21) | GB: the General Product Safety Regulations 2005 and the sector regulations (toys, electrical, cosmetics, PPE), **Great Britain** only. Northern Ireland and IE: the **EU** General Product Safety Regulation 2023/988 and the EU sector rules. US: Congress, the Consumer Product Safety Act and the CPSIA (children's products), with **state** rules such as California's Proposition 65. CA: Parliament, the Canada Consumer Product Safety Act. AU: the Australian Consumer Law's mandatory standards. NZ: the Fair Trading Act's product safety standards | Northern Ireland; US states | Held nationally. Gap G6 (Northern Ireland). **Gap G18 (new):** no line names a US state's own product rule |

### 3.8 Data, children and the checks for working with them

| Rule | Maker and law | Where another body makes it | App today and gap |
|---|---|---|---|
| Data protection fee (GB13, F4) | UK Parliament: the Data Protection (Charges and Information) Regulations 2018, UK-wide | One rule | Held. No gap |
| Personal data | GB: the UK GDPR and the Data Protection Act 2018. IE: the **EU** GDPR 2016/679 and the Data Protection Act 2018. US: no general federal law; **state** consumer privacy laws, such as California's CCPA. CA: PIPEDA, with Quebec's, Alberta's and British Columbia's acts in its place. AU: the Privacy Act 1988, which leaves out a business with a turnover of $3 million or less unless, for example, it is a health service provider or trades in personal information. NZ: the Privacy Act 2020 | US states; three provinces | The GB fee only. **Gap G19 (new):** the Australian small business exemption, and its exceptions, are not named |
| Children online (L14) | GB: the ICO's Children's code (Data Protection Act 2018 s.123). IE: the DPC's Fundamentals, under the **EU** GDPR. US: COPPA, 15 U.S.C. s.6501, under 13. AU: the Children's Online Privacy Code (Privacy Act). CA: PIPEDA; NZ: the Privacy Act | US states add their own | Held. No gap for the app's rule |
| Working with children (L13) | GB by nation: the Safeguarding Vulnerable Groups Act 2006 (England & Wales), the Disclosure (Scotland) Act 2020 and PVG scheme, the 2007 Order (Northern Ireland). IE: the National Vetting Bureau Acts 2012 to 2016. US: **state** law. CA: the vulnerable sector check (the Criminal Records Act), asked for by the organisation. AU: each **state's** Working with Children Check. NZ: the Children's Act 2014, for state-funded work | As in the column before | Held by nation and state. No gap |

### 3.9 Premises and local rules

| Rule | Maker and law | Where another body makes it | App today and gap |
|---|---|---|---|
| Small business rate relief (GB17, F18) | Each nation: England's Local Government Finance Act 1988; **Wales**: 100% relief up to £6,000 rateable value, tapering to nothing at £12,000; **Scotland**: the Small Business Bonus Scheme, 100% up to £12,000, tapering to nothing at £20,000; **Northern Ireland**: 50% up to £2,000 net annual value, 25% up to £5,000 and 20% up to £15,000 | Four schemes | Gap G4: England's for the whole UK. The figures for the other three are found |
| Music licence (GB18) | UK Parliament: the Copyright, Designs and Patents Act 1988; the licence comes from PPL PRS | Copyright law is national in every country; each has its own licensing bodies | **Gap G20 (new):** the suggestion is held for GB only; the other five countries' licences are not named |
| Shop trading hours (L15) | GB: the Sunday Trading Act 1994 (England & Wales), Northern Ireland's 1997 Order; Scotland none. CA: each **province** (Ontario's Retail Business Holidays Act). AU: each **state's** trading hours act. NZ: the Shop Trading Hours Act 1990, with councils' Easter Sunday policies. IE: none. US: a few states and counties | As in the column before | Gap G12 (Ontario's for every province) |
| Most people a room holds (L16) | GB: the Regulatory Reform (Fire Safety) Order 2005 (England & Wales), the Fire (Scotland) Act 2005, Northern Ireland's 2010 regulations. IE: the Fire Services Act 1981. US: the fire code each **state or city** adopts. CA: the National Fire Code as each **province** adopts it. AU: the National Construction Code as each **state** adopts it. NZ: the Building Act 2004 | As in the column before | A pointer in the "i". No gap |
| Professional registration (`professional`) | Each profession's act and body: national in GB, IE, AU and NZ; **state** boards in the US; **provincial** orders in Canada | US states; CA provinces | A pointer. No gap |

### 3.10 Lists that are not law

The activity codes (L1 to L5), the currencies (L9) and the useful lives of assets (F8) come from statistics offices, ISO 4217 and a state asset schedule, not from a law. Research 25 holds their editions.

## 4. The gaps, with the ones this research adds

Research 26 names G1 to G12. This research adds:

- **G13** Canada: a federal corporation registers in each province where it carries on business, and a provincial corporation pays its province's fees. Neither is held.
- **G14** Canada: the provincial employer health taxes are not named in the "i".
- **G15** Sector orders above the national floor: Australia's modern awards (pay, overtime, breaks, holiday premiums), Ireland's Employment Regulation Orders and construction Sectoral Employment Order, the Agricultural Wages Orders of Scotland and Wales and Northern Ireland's board, and Quebec's decrees. The app names none, and an Australian staff card uses the national minimum wage.
- **G16** The US "i" on employee or in business does not say that some states apply a stricter test.
- **G17** New Zealand: the product liability sentence does not say that ACC covers injuries.
- **G18** The US product safety lines name no state rule, such as Proposition 65.
- **G19** Australia: the Privacy Act's small business exemption is not named.
- **G20** The music licence is held for GB only.

Two points first thought to be gaps hold: Northern Ireland's least employers' liability cover is £5 million, as in Great Britain, and New Zealand's Fair Pay Agreements Act was repealed from 20 December 2023, so no fair pay agreement applies there.

## 5. The laws, on their official legislation sites

Each act or section below was opened on its government's legislation site on 26 December 2026.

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

**Still to open, each on its legislation site, before a change rests on it.** The rest of the laws named in section 3 were not opened in this research. Some are already cited by the app in `Sources.ts` (the consumer cancellation rules, the employment status tests, the employer contributions) or by Research 26 section 7. The others are: the Finance Act 1998 Sch. 18, the Corporation Tax Act 2009, the PAYE Regulations 2003, the Social Security Contributions and Benefits Act 1992, the National Minimum Wage Act 1998, the Banking and Financial Dealings Act 1971, the St Andrew's Day Bank Holiday (Scotland) Act 2007, the Employers' Liability (Compulsory Insurance) Act 1969, the Health and Safety at Work etc. Act 1974, the Hallmarking Act 1973, the Consumer Protection Act 1987, the General Product Safety Regulations 2005, the Data Protection Act 2018 s.123, the Safeguarding Vulnerable Groups Act 2006, the Sunday Trading Act 1994, the Regulatory Reform (Fire Safety) Order 2005 and the Fire (Scotland) Act 2005 (GB); the VAT Consolidation Act 2010, the National Minimum Wage Act 2000, the Consumer Rights Act 2022 and the Social Welfare Consolidation Act 2005 (IE); 26 U.S.C. ss.3111, 3301 and 6109, 29 U.S.C. ss.206 and 207, 5 U.S.C. s.6103, 15 U.S.C. s.6501 and the Consumer Product Safety Act (US); the Canada Consumer Product Safety Act and the Criminal Records Act (CA); the Corporations Act 2001, the Superannuation Guarantee (Administration) Act 1992 and the Privacy Act 1988 (AU); the Minimum Wage Act 1983, the Holidays Act 2003, the KiwiSaver Act 2006, the Goods and Services Tax Act 1985 s.51, the Fair Trading Act 1986 and the Children's Act 2014 (NZ); and the EU's VAT Directive 2006/112/EC, GDPR 2016/679, Consumer Rights Directive 2011/83/EU, General Product Safety Regulation 2023/988 and Working Time Directive 2003/88/EC.

## 6. Sources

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

Each US state's breaks and daily overtime are read on that state's own labour office page, as the breaks proposal sets out.
