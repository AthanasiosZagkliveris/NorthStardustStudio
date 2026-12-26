# 26. How each country's law is divided

Status: **research**, written 2026-12-26. For each of the six countries, the levels of government that make the law, and for each area of law the app covers, which level sets the rule, where the rule differs inside the country, and which place the app reads today. Asked by the owner on 2026-12-26 (22:21 UTC+2): "Define how each country's laws (countries that app covers) are defined / divided, specific for parts that the app covers."

Related: Research 25 (the figures each law sets, with their dates), Research 3 (the lists and classifications), Research 4 (age limits by activity), Research 15 (currencies), Questions 4 (the Legal Entity), Questions 10 (the legal starts and suggestions).

## 1. How the research was done

**In the app.** The modules under `src/framework/engine/legal/` and the places that read them (`LegalEntityJurisdictions.ts`, `LegalFigures.ts`, `LegalStarts.ts`, `LegalSuggestions.ts`, `UsStates.ts`, `PublicHolidays.ts`, `LawSources.ts`, `capability/taskbookPlan.ts`, `capability/openingHours.ts`, `financial/taskbookCosts.ts`) were read on main at `ab6ee05` to see which level of each country every rule is held for, and how the app learns the Organisation's place.

**Online.** Each country's own government pages on how its powers are shared (section 6). A figure is not repeated here: each figure, its value and its dates live in Research 25.

## 2. The levels in each country

| Country | Levels that make law for a business | Parts below the country | How the app knows the place today |
|---|---|---|---|
| **GB** United Kingdom | UK Parliament; the Scottish Parliament, the Senedd (Wales) and the Northern Ireland Assembly for devolved matters; local councils | 4 nations: England, Scotland, Wales, Northern Ireland. Scotland and Wales make law on whatever is not reserved to the UK; Northern Ireland on "transferred" matters, with others "reserved" or "excepted" | No question. The nation is read from the postcode in the address (BT is Northern Ireland, the Scottish areas are Scotland, the rest England & Wales), for public holidays and the check for working with children |
| **IE** Ireland | The Oireachtas; EU law, which applies directly; 31 local authorities | None with law-making powers | Not needed: one national law |
| **US** United States | Congress and federal agencies; each state's legislature; counties and cities | 50 states and the District of Columbia | The **State** question on the Legal Entity (the state of formation), read for the state's filings, fees, sales tax and minimum wage |
| **CA** Canada | Parliament (the matters the Constitution gives it); each province's and territory's legislature; municipalities | 10 provinces, 3 territories | The **Province or Territory** question on the Legal Entity, with "Federal (Corporations Canada)" as a choice, read for the minimum wage and public holidays |
| **AU** Australia | The Commonwealth Parliament; each state's and territory's parliament; local councils | 6 states, 2 mainland territories | No question. The state is read from the four-digit postcode in the address, for public holidays only |
| **NZ** New Zealand | Parliament; 78 councils (11 regional, 67 territorial, 5 of them unitary) | None with law-making powers; councils make bylaws | Not needed for law; the anniversary region for public holidays is read from the postcode |

**Two places a business can be.** In Canada and the US the Legal Entity's question asks where the business is **formed**. The employment, consumer and sales-tax rules follow where the business **works and sells**, which is usually the same place for a start-up and can differ (a Delaware LLC working in Texas; a federal corporation working in Manitoba). In GB and Australia the place is read from the **address**, which is where it works.

## 3. Each area of law, by country

Each table says who sets the rule, where it differs inside the country, and what the app holds today. "One rule" means the same rule for the whole country.

### 3.1 Forming and registering the business

| Country | Who sets it | Where it differs | What the app holds |
|---|---|---|---|
| GB | UK: Companies House for companies and LLPs, HMRC for a sole trader | One register for the UK; a company's registered office is in England & Wales, Scotland or Northern Ireland, and partnership law in Scotland differs | UK forms and fees (GB1, GB2) |
| IE | National: the CRO, the RBO, Revenue | One rule | National forms and fees |
| US | **State**: each Secretary of State forms LLCs and corporations; federal: the EIN from the IRS | Fees, yearly reports, publication and fixed yearly taxes differ by state; a business working in another state registers there as a foreign entity | Each state's filings and fees (`UsStates.ts`), the federal EIN (US1) |
| CA | **Federal or provincial**: a corporation forms with Corporations Canada or one province's registrar; a sole proprietorship registers with its province | A provincial corporation working in another province registers there too (extra-provincial registration) | The registrar of the choice made (`LegalEntityJurisdictions.ts`); federal fees (CA1, CA2) |
| AU | **Commonwealth**: ASIC for companies and business names, the ABR for the ABN | One rule: business names "are registered nationally" | National forms and fees (AU1, AU2) |
| NZ | National: the Companies Office, the NZBN | One rule | National forms and fees (NZ1, NZ2) |

### 3.2 Tax on profit

| Country | Who sets it | Where it differs | What the app holds |
|---|---|---|---|
| GB | UK: HMRC (Income Tax, Corporation Tax) | **Scotland** sets its own Income Tax rates and bands on wages, pensions and most other income (dividends and savings follow the UK rates); Wales sets the Welsh rates within Income Tax. Corporation Tax is one UK rate | The founder types the rate; the "i" points to the UK page (`LawSources.ts`) |
| IE | National: Revenue | One rule | The founder types the rate |
| US | **Federal and state**: IRS income tax; most states tax income, some also cities | Each state's own income or franchise tax | The founder types the rate; a state's fixed yearly tax where its page confirms it (`UsStates.ts`) |
| CA | **Federal and provincial**: the CRA collects both, except Quebec, which collects its own | Each province's rates; Quebec its own return | The founder types the rate |
| AU | Commonwealth: the ATO | One rule | The founder types the rate |
| NZ | National: Inland Revenue | One rule | The founder types the rate |

### 3.3 Tax on sales (VAT, GST, sales tax)

| Country | Who sets it | Where it differs | What the app holds |
|---|---|---|---|
| GB | UK: HMRC | One rate and threshold for the UK; Northern Ireland follows EU VAT rules for goods under the Windsor Framework | UK rate and threshold |
| IE | National, under the EU VAT Directive | One rule | National rate and thresholds |
| US | **State and local**: no federal sales tax | Each state's rate and registration; 5 states have none statewide; counties and cities add their own | Whether the state has a sales tax and where to register (`UsStates.ts`) |
| CA | **Federal and provincial**: the 5% GST everywhere; in 5 provinces the HST in its place (13% Ontario, 14% Nova Scotia, 15% New Brunswick, Newfoundland and Labrador, Prince Edward Island) | British Columbia, Manitoba and Saskatchewan add a provincial sales tax; Quebec adds the QST; Alberta and the territories add none | The 5% GST only, for every province |
| AU | Commonwealth: GST | One rule | National rate and threshold |
| NZ | National: GST | One rule | National rate and threshold |

### 3.4 What an employer pays on top of pay

| Country | Who sets it | Where it differs | What the app holds |
|---|---|---|---|
| GB | UK: HMRC (employer's National Insurance), the Pensions Regulator (workplace pension) | One rule | The founder types the on-cost rate; the "i" points to the UK page |
| IE | National: PRSI, auto-enrolment | One rule | As GB |
| US | **Federal and state**: Social Security, Medicare and the federal unemployment tax (FUTA, 0.6% after the state credit); the **state** unemployment tax, each state with its own rate and wage base | Each state's unemployment tax; some states add disability or paid-leave contributions | As GB |
| CA | **Federal**: CPP and EI through the CRA; **Quebec**: the QPP and the QPIP in their place, through Revenu Québec | Quebec; provincial health or payroll levies in some provinces | As GB |
| AU | **Commonwealth**: superannuation; **state**: payroll tax, each state with its own threshold and rate, paid where the workers are | Each state's payroll tax | As GB |
| NZ | National: KiwiSaver, ACC levies | One rule | As GB |

### 3.5 Pay, working time and holidays

| Country | Who sets it | Where it differs | What the app holds |
|---|---|---|---|
| GB | Employment law is **devolved to Northern Ireland**; Great Britain (England, Scotland, Wales) shares one law. The minimum wage is one UK rate | Northern Ireland's employment law and codes differ from Great Britain's; bank holidays differ in each nation | UK minimum wage; Great Britain's break, leave and working-time rules for the whole UK; bank holidays by nation from the postcode |
| IE | National: the WRC | One rule | National rules |
| US | **Federal and state**: the FLSA's minimum wage and 40-hour overtime week; each state's higher minimum wage, its own overtime and breaks | Each state's minimum wage, daily overtime in some states, meal and rest breaks set by states only; leave is agreed, not set by federal law | Federal and each state's minimum wage; the federal overtime week; no break |
| CA | **Provincial and territorial** for most businesses; **federal** (the Canada Labour Code) for federally regulated industries (banks, air, telecoms, interprovincial transport) and for private businesses in the three territories | Each province's minimum wage, overtime week, breaks, vacation and holidays | Each province's minimum wage and holidays; **Ontario's** overtime week, break, vacation and holiday premium for every province |
| AU | **Commonwealth**: the Fair Work system (the National Employment Standards and modern awards) for most private employers; **WA's** state system for sole traders, partnerships and trusts without a company employing in Western Australia | Western Australia's state system; long service leave and public holidays by state | National minimum wage, leave and break; public holidays by state from the postcode |
| NZ | National | One rule; anniversary days by region | National rules; the anniversary region from the postcode |

### 3.6 Workplace safety and the employer's insurance

| Country | Who sets it | Where it differs | What the app holds |
|---|---|---|---|
| GB | **Great Britain**: the HSE and the Employers' Liability (Compulsory Insurance) Act 1969; **Northern Ireland**: the HSENI and its own order | Separate law and regulator in Northern Ireland; the same £5 million least cover | Employers' liability insurance from the GB guide (GB11), for the whole UK |
| IE | National: the HSA | One rule; employer's liability insurance is not compulsory | Public liability and professional indemnity by activity |
| US | **State**: workers' compensation, each state with its own board; federal: OSHA | Each state's workers' compensation | Public liability and professional indemnity by activity; no employer's insurance |
| CA | **Provincial and territorial**: each has its own workers' compensation board (one shared by the Northwest Territories and Nunavut) and safety law | Each province's board and premiums | Public liability and professional indemnity by activity; no employer's insurance |
| AU | **State and territory**: each has its own WHS regulator and workers' compensation authority; the model WHS laws apply everywhere except Victoria | Each state's workers' compensation and WHS law | Public liability and professional indemnity by activity; no employer's insurance |
| NZ | National: WorkSafe, ACC | One rule | Public liability and professional indemnity by activity; no employer's insurance |

### 3.7 Consumer law

| Country | Who sets it | Where it differs | What the app holds |
|---|---|---|---|
| GB | UK: the Consumer Rights Act 2015, the Consumer Contracts Regulations 2013 | One rule for the business's duties; trading-standards services sit with councils | The right to cancel digital products and services |
| IE | National, from EU directives: the Consumer Rights Act 2022 | One rule | The right to cancel digital products and services |
| US | **Federal and state**: the FTC Act; each state's consumer protection law and its attorney general | Each state's law and remedies | Not held |
| CA | **Provincial**: each province's consumer protection act; federal: the Competition Act on advertising | Each province's law | Not held |
| AU | **One national law, applied by each state**: the Australian Consumer Law (Schedule 2 of the Competition and Consumer Act 2010); the ACCC and each state's fair-trading office enforce it | One rule; enforcement by state | Not held |
| NZ | National: the Consumer Guarantees Act 1993, the Fair Trading Act 1986 | One rule | Not held |

### 3.8 Product safety

| Country | Who sets it | Where it differs | What the app holds |
|---|---|---|---|
| GB | **Great Britain**: the General Product Safety Regulations 2005 and the UKCA rules; **Northern Ireland**: the EU General Product Safety Regulation (2023/988) under the Windsor Framework, from 13 December 2024, with a responsible operator in Northern Ireland or the EU | Northern Ireland follows EU product rules | Great Britain's rules for the whole UK (`ProductSafety.ts`) |
| IE | EU: the GPSR, enforced by the CCPC | One rule | EU rules |
| US | **Federal**: the CPSC; some states add their own (warning labels, chemicals) | Some states' own product rules | Federal rules |
| CA | **Federal**: the Canada Consumer Product Safety Act (Health Canada) | One rule | Federal rules |
| AU | **Commonwealth**: the ACL's safety standards and bans (ACCC) | One rule | National rules |
| NZ | National: product safety standards under the Fair Trading Act | One rule | National rules |

### 3.9 Data protection

| Country | Who sets it | Where it differs | What the app holds |
|---|---|---|---|
| GB | UK: the UK GDPR and the Data Protection Act 2018, the ICO | One rule | The ICO fee (GB13) |
| IE | EU: the GDPR; the Data Protection Commission | One rule | Not held |
| US | **No general federal law**; the FTC for unfair or deceptive practice; **state** privacy laws (California's CCPA first, for businesses over its thresholds, such as gross revenue over $25 million) | Each state's privacy law, most with thresholds a start-up rarely reaches | Not held |
| CA | **Federal**: PIPEDA; **Quebec, Alberta and British Columbia** have their own private-sector laws in its place inside the province (PIPEDA still applies to transfers across a border) | Quebec, Alberta, British Columbia; health information laws in some provinces | Not held |
| AU | Commonwealth: the Privacy Act 1988 | One rule; most small businesses under its turnover limit are exempt | Not held |
| NZ | National: the Privacy Act 2020 | One rule | Not held |

### 3.10 Licences, premises and local rules

| Country | Who sets it | Where it differs | What the app holds |
|---|---|---|---|
| GB | **Councils** grant most licences (food registration, alcohol, street trading); business rates are set **by nation**: England's councils collect them, and Scotland, Wales and Northern Ireland run their own schemes and reliefs | Rates, reliefs and licensing law differ by nation; Sunday trading differs by nation | Business rates with England's small business rate relief (GB17), for the whole UK; Sunday trading by nation as text |
| IE | National law; the **local authorities** collect commercial rates and grant planning and some trading licences | Each authority's rate | Not held |
| US | **Federal, state and local**: "States tend to regulate a broader range of activities than the federal government"; counties and cities set their own licences and permits | Each state, county and city | Not held |
| CA | **Provincial and municipal**: provinces license trades and activities; cities issue business licences | Each province and city | Ontario's retail holidays as text, for every province |
| AU | **State, territory and local**: occupational and activity licences by state; councils for food premises, signage and trading | Each state and council | Public holidays by state |
| NZ | National law; **councils** register most food businesses (MPI registers custom food control plans), grant alcohol licences and make bylaws | Each council's bylaws and fees | Not held |

## 4. Where the app reads one place for the whole country

These are the places where the law differs inside the country and the app gives one answer for all of it. Each is information for the owner; nothing here is built.

| # | Country | Area | The app today | What differs |
|---|---|---|---|---|
| G1 | CA | Working time (3.5) | Ontario's overtime week (44 hours), break, vacation and holiday premium for every province | Each province sets its own; the territories and federally regulated industries follow the Canada Labour Code |
| G2 | CA | Tax on sales (3.3) | The 5% GST for every province | HST in 5 provinces; PST in 3; QST in Quebec |
| G3 | CA | Employer costs (3.4) | One national source | Quebec's QPP and QPIP |
| G4 | GB | Business rates (3.10) | England's small business rate relief for the whole UK | Scotland, Wales and Northern Ireland have their own schemes |
| G5 | GB | Employment and safety (3.5, 3.6) | Great Britain's rules and the HSE guide for the whole UK | Northern Ireland's own employment law, the HSENI and its own insurance order |
| G6 | GB | Product safety (3.8) | Great Britain's rules for the whole UK | Northern Ireland follows the EU GPSR |
| G7 | GB | Tax on profit (3.2) | The founder types the rate | Scotland's own Income Tax bands for a sole trader or partner |
| G8 | AU | Employer costs, safety (3.4, 3.6) | No state question; the state is read from the postcode for holidays only | Payroll tax, workers' compensation and WHS by state |
| G9 | AU | Employment (3.5) | The national system for every business | Western Australia's state system for a sole trader, partnership or trust without a company |
| G10 | US | Working time (3.5) | The federal overtime week, no break | Daily overtime and breaks in some states |
| G11 | US, CA | The place (section 2) | The state or province of formation | The rules of where the business works and sells |
| G12 | CA | Shop trading hours (3.10) | Ontario's retail holidays in the Opening Hours' "i" | Each province sets its own |

## 5. What this means for each country

- **One law for the country, as the app reads it:** Ireland and New Zealand. Their councils only collect rates, license premises and make bylaws.
- **One law with a split inside:** the United Kingdom (Scotland's Income Tax; Northern Ireland's employment, safety and product law; each nation's rates and holidays) and Australia (one company, tax, consumer and employment law, with payroll tax, workers' compensation, safety and holidays by state).
- **Two full levels:** the United States and Canada, where the state or province sets most of what an employer and a seller follow, beside the federal law.

## 6. The figures and lists of Research 25, by level

Each row of Research 25, section 2, beside the level of the country that sets it (section 3). **Held as the law is divided** means the app holds a value for each part where the law differs; **one place for the country** means one value stands for parts that differ (the gap in section 4).

| Row (Research 25) | The level that sets it | Held for | How it compares |
|---|---|---|---|
| F1 Consumption-tax threshold | national in GB, IE, AU, NZ; federal in CA; state in the US | one value each; the US by state (F3) | Held as the law is divided |
| F2 Company fees | national in GB, AU, NZ; federal or provincial in CA | CA federal incorporation only | One place for the country: a provincial incorporation's fees are not held |
| F3 US state filings, fees, sales tax | state | each state and DC | Held as the law is divided; county and city sales tax not held |
| F4 ICO fee | UK | UK | Held as the law is divided |
| F5 Legal start deadlines | UK, IE | UK, IE | Held as the law is divided |
| F7 Minimum wage | national in GB, IE, AU, NZ; federal and provincial in CA; federal and state in the US | each province and state | Held as the law is divided; city rates (New York City, Portland) only as a note |
| F10, F11 Least to live on | national | national | Held as the law is divided |
| F12 Consumption-tax rate | national in GB, IE, AU, NZ; federal and provincial in CA | CA the 5% GST | One place for the country (G2) |
| F13 Least paid leave | provincial in CA | Ontario's | One place for the country (G1) |
| F14 Overtime week | federal and state in the US; provincial in CA | US federal; Ontario's | One place for the country (G1, G10) |
| F15 Breaks | provincial in CA; state in the US; Great Britain and Northern Ireland each their own | Ontario's for CA; none for the US; Great Britain's for the UK | One place for the country (G1, G5, G10) |
| F16 Holiday premium | provincial in CA | Ontario's | One place for the country (G1) |
| F17 Employers' liability cover | Great Britain and Northern Ireland each their own law | Great Britain's guide | One place for the country (G5); the least cover, £5 million, is the same |
| F18 Business rates relief | each UK nation | England's | One place for the country (G4) |
| F19, F20 Hallmarks, right to cancel | national in GB and IE | GB, IE | Held as the law is divided |
| F21 Product safety dates | US federal; GB | US, GB | Held as the law is divided; Northern Ireland follows the EU (G6) |
| L1 to L5 Activity codes | each country's registry | each country | Held as the law is divided |
| L6 Legal forms | state in the US; federal or provincial in CA | the forms by country; the registry by state or province | Held as the law is divided |
| L10 Public holidays | each UK nation; each province, state and region | each nation, province, state, show area and region | Held as the law is divided |
| L11 Product safety | Great Britain and Northern Ireland differ | Great Britain's | One place for the country (G6) |
| L13 Working with children | each UK nation; each Australian state | each UK nation; AU named by state | Held as the law is divided |
| L15 Shop trading hours | each UK nation; each province; each state | each UK nation; Ontario's; AU and the US as a pointer to the state | One place for the country in CA (G12) |
| L16 Room capacity | AU by state | AU named by state | Held as the law is divided |
| L17 Statements of law | Scotland's Income Tax; Quebec's QPP | one national page each | One place for the country (G3, G7) |

What Research 26 adds that Research 25 holds no row for: payroll tax and workers' compensation by Australian state (G8), the provincial sales taxes of Canada (G2), Western Australia's state employment system (G9), and the state and provincial consumer and privacy laws (sections 3.7 and 3.9), which the app holds no rule for.

## 7. Sources

All opened on 26 December 2026 unless another date is given.

- Business.gov.au (2025) *Payroll tax*. Available at: https://business.gov.au/finance/tax/payroll-tax (Accessed: 26 December 2026).
- Business.gov.au (2025) *Register your business name*. Available at: https://business.gov.au/registrations/register-your-business-name (Accessed: 26 December 2026).
- Cabinet Office (2025) *Devolution of powers to Scotland, Wales and Northern Ireland*. Available at: https://www.gov.uk/guidance/devolution-of-powers-to-scotland-wales-and-northern-ireland (Accessed: 26 December 2026).
- Cabinet Office (n.d.) *Devolution factsheet*. Available at: https://assets.publishing.service.gov.uk/media/691afaec84a267da57d705ab/Devolution_factsheet.pdf (Accessed: 26 December 2026).
- California Department of Justice (2026) *California Consumer Privacy Act (CCPA)*. Available at: https://oag.ca.gov/ccpa (Accessed: 26 December 2026).
- Canada Revenue Agency (2025) *GST/HST calculator (and rates)*. Available at: https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/charge-collect-which-rate/calculator.html (Accessed: 26 December 2026).
- CIPD (2026) *Employment law: key differences between Northern Ireland and Great Britain*. Available at: https://www.cipd.org/uk/knowledge/factsheets/northern-ireland-differences-factsheet/ (Accessed: 26 December 2026).
- Commonwealth of Australia (n.d.) *About Australian Consumer Law*. Available at: https://consumer.gov.au/about (Accessed: 26 December 2026).
- Department for Business and Trade (2024) *EU Regulation 2023/988 on general product safety: factsheet (Northern Ireland)*. Available at: https://www.gov.uk/government/publications/general-product-safety-regulations-northern-ireland/eu-regulation-2023988-on-general-product-safety-factsheet (Accessed: 26 December 2026).
- Employment and Social Development Canada (2026) *List of federally regulated industries and workplaces*. Available at: https://www.canada.ca/en/services/jobs/workplace/federally-regulated-industries.html (Accessed: 26 December 2026).
- Fair Work Commission (n.d.) *Who Australia's national workplace relations system covers*. Available at: https://fwc.gov.au/apply-or-lodge/who-australias-national-workplace-relations-system-covers (Accessed: 26 December 2026).
- Government of Canada (2024) *Incorporating in a specific province or territory*. Available at: https://www.canada.ca/en/services/business/start/register-with-gov/register-corp/register-corp-prov.html (Accessed: 26 December 2026).
- Government of Ireland (n.d.) *Local government structure and functions*. Available at: https://www.gov.ie/en/organisation-information/26251-local-government-structure-and-functions (Accessed: 26 December 2026).
- Government of Western Australia (2026) *Which system of employment law applies*. Available at: https://www.wa.gov.au/organisation/private-sector-labour-relations/which-system-of-employment-laws-applies (Accessed: 26 December 2026).
- HM Revenue & Customs (2026) *Income Tax in Scotland*. Available at: https://www.gov.uk/scottish-income-tax (Accessed: 26 December 2026).
- HSENI (n.d.) *Insurance*. Available at: https://www.hseni.gov.uk/articles/insurance (Accessed: 26 December 2026).
- Local Government Commission (2026) *About local government in New Zealand*. Available at: https://www.lgc.govt.nz/about-us/about-local-government-in-new-zealand/ (Accessed: 26 December 2026).
- Ministry for Primary Industries (2025) *MPI and local councils are registration authorities*. Available at: https://www.mpi.govt.nz/food-business/regulators-verifiers/information-registration-authorities/ (Accessed: 26 December 2026).
- Ministry of Housing, Communities and Local Government (2026) *Business rates*. Available at: https://www.gov.uk/introduction-to-business-rates (Accessed: 26 December 2026).
- Office of the Privacy Commissioner of Canada (n.d.) *Provincial laws that may apply instead of PIPEDA*. Available at: https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/legislation-related-to-pipeda/provincial-legislation-deemed-substantially-similar-to-pipeda/ (Accessed: 26 December 2026).
- Revenu Québec (n.d.) *Québec Pension Plan contributions*. Available at: https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/calculating-source-deductions-and-employer-contributions/quebec-pension-plan-contributions/ (Accessed: 26 December 2026).
- Safe Work Australia (n.d.) *Model WHS laws: legislation*. Available at: https://www.safeworkaustralia.gov.au/law-and-regulation/legislation (Accessed: 26 December 2026).
- U.S. Department of Labor (n.d.) *Unemployment Insurance tax topic*. Available at: https://oui.doleta.gov/unemploy/uitaxtopic.asp (Accessed: 26 December 2026).
- U.S. Department of Labor (n.d.) *Workers' compensation*. Available at: https://www.dol.gov/general/topic/workcomp (Accessed: 26 December 2026).
- U.S. Small Business Administration (2026) *Apply for licenses and permits*. Available at: https://www.sba.gov/business-guide/launch-your-business/apply-licenses-permits (Accessed: 26 December 2026).
- USAGov (n.d.) *State consumer protection offices*. Available at: https://www.usa.gov/state-consumer (Accessed: 26 December 2026).
- Workplace Safety and Insurance Board (2021) *Canadian WCBs*. Available at: https://www.wsib.ca/en/wcbs (Accessed: 26 December 2026).

The laws named in section 3 without a page here (the Consumer Rights Act 2015, the Consumer Contracts Regulations 2013, the Consumer Rights Act 2022, the Consumer Guarantees Act 1993, the Fair Trading Act 1986, the Privacy Acts, PIPEDA, the Canada Consumer Product Safety Act) are the ones the app already cites in `Sources.ts` and `LegalSuggestions.ts`.
