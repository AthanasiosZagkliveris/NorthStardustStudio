# App tests guide

Status: **reference**, written 2026-11-21; the list of every test (from "Every test, in detail" to the end) **generated** since 2026-12-11 by `npm run docs:tests` from the tests themselves. The app's tests: where they are, how they run (Vitest, the pre-commit hook, CI), and what every test file checks, grouped by purpose: the law, each System's pages, the documents, the tools round the Systems, saving and examples, the shared screen parts, and the design system and docs. What to run after a change is AI 3.

**Contents**

- [The app's tests: where they are and what they check](#the-apps-tests-where-they-are-and-what-they-check)
- [Every test, in detail](#every-test-in-detail)
- [Law by country: every test](#law-by-country-every-test)
- [Identity & Brand: every test](#identity--brand-every-test)
- [Business: Foundation & Engagement: every test](#business-foundation--engagement-every-test)
- [Business: Infrastructure & Capability: every test](#business-infrastructure--capability-every-test)
- [Business: Financials: every test](#business-financials-every-test)
- [Strategy: every test](#strategy-every-test)
- [Business documents: every test](#business-documents-every-test)
- [Workbook, Calendar & tools: every test](#workbook-calendar--tools-every-test)
- [Saving & examples: every test](#saving--examples-every-test)
- [Shared screen parts: every test](#shared-screen-parts-every-test)
- [Design system & docs: every test](#design-system--docs-every-test)

## The app's tests: where they are and what they check

### Where they are and how they run

[Every test, in detail](#every-test-in-detail) lists every test, written from the tests themselves, with the count of each file and describe block; `npx vitest list` gives the total (the list carries no totals, so two pull requests that add tests to different files do not conflict in it). Two more tests are skipped on purpose and are not in that list: they rewrite the saved examples and the saved document words, and run only when asked. Most test files sit beside the file they test and carry its name with `.test.ts` or `.test.tsx` added, so `FinancialModel.ts` is tested by `FinancialModel.test.ts` next to it. The house-rule tests and the shared test helpers are in src/test/.

They are written with Vitest and come in two kinds:

- **Logic tests** (the framework, the design library, the docs, the styles) run without a screen, in a few seconds.
- **Screen tests** (everything else: components, pages, services, data, hooks and the house rules) draw the app's parts in a simulated browser page and click and type into them like a person would.

How to run them:

| Command | What it runs | When |
| --- | --- | --- |
| `npm run test:changed` | only the tests that reach the files you changed | while working |
| `npx vitest run` | every test (about 2 minutes) | before a push |
| `node tools/scripts/ci/changed-tests.mjs` | only the tests the branch's last commit reaches (CI's pull request run) | to see what CI will run |
| `npm run docs:tests` | writes the list of every test in this guide again (about a minute) | after adding, renaming or removing a test |
| `npm run verify` | every test, then the code and docs checks, this guide's list included | before a push; CI runs the same checks, plus a build, on every push |
| `npx vitest run src/framework/engine/financial` | one folder or one file | when looking at one area |

### How much of the code the tests reach

Measured on 2026-11-22 with `npx vitest run --coverage` (`@vitest/coverage-v8`, installed only for the run): 79.0% of the lines of `src/`, 72.7% of the branches, 77.8% of the functions. The parts the tests reach least are the answers of Systems 05 to 24 (the checklist and card lists, the Process Library), the export (`AnswerExport.ts` 25%, `ExportFlow.tsx` 45%), `CalendarTaskService.ts` (27%), `jumpTo.ts` (28%) and `Landing.tsx` (35%); the review of 2026-11-21 (`docs/14-archive/archive.md`, T3) says which to test.

### Keeping the tests lean

Measured on 2026-12-27 (owner: "far too many"): the number of tests costs little time (most take under 0.05 s; the slowest 300 take about 70% of the run, and the unit tests run beside the longer layout and screens checks), so the rules are about upkeep and speed, never about removing a check:

- **One place for each check.** A test does not repeat what a verify script already fails on (`tokens:check`, `lint:styles`, `docs:values:check`, `docs:assets:check`); a test of app code that nothing else in the app calls goes with that code. Every rule keeps at least one test, proven by breaking the code and seeing a test fail.
- **No history in a test.** Why a golden file or a snapshot moved is said in the commit message; the file's own history is `git log -p`. (Until 2026-12-27 `FounderPeriod.test.ts` kept a dated line for every rewrite: 200 lines, edited in 29 of 55 changes to the examples.)
- **Slow tests are made faster at the source.** A test that draws a whole example takes as long as the app takes; the Taskbook's tests went from 27 s to about 15 s when the plan worked each date's weekday and each month's key day out once, which the app gains too (Research 12).

### Only the tests a change reaches

On a pull request, CI runs only the tests a change can reach (owner, 2026-12-27 14:58 UTC+2: "if a change is on a specific part and knowing that it cannot effect some other parts, we could avoid to tests them all, but only the involved parts"). The chain is the code's own: Vitest reads the imports and runs each test file that imports, directly or through other files, a file the change touched. The answers flow one way (Identity into Business, Segments into Profiles, Offerings and channels, Foundation & Engagement into Infrastructure & Capability into Financials), and so do the imports: a change to the Financials reaches the Financials' tests, a change to the Legal Entity reaches every part that reads it. Always run as well: the test files that read the disk themselves (a document, a stylesheet), which no import shows. Every test runs on each merge to main, and on a pull request that changes what every test stands on (the packages, `src/test/`, the configs). Measured on 2026-12-27: a change to an example's words reached 168 of 3,139 tests; the staff cards, which touch parts every page reads, about 2,600. The script is `tools/scripts/ci/changed-tests.mjs`; this guide's list is then checked for the files that ran (`tests-list.mjs --partial`), every other part kept as written.

### The groups, by purpose

Every test is grouped by what it protects (owner, 2026-12-27 14:15 UTC+2: "can you group the tests according to their purpose?"): first the app's own parts, then what holds every part. A test stays beside the file it tests; the group comes from its path (`GROUPS` in `tools/scripts/docs/tests-list.mjs`, where a file joins the first group that names it, so a Business page's law test stands with the law). A new test file that no group names stops `npm run docs:tests` until it is given one.

| Group | What it protects |
| --- | --- |
| [Law by country](#law-by-country-every-test) | each country's registrations and taxes, legal figures in force and their sources, staff pay, leave, overtime, holidays, contracts and product safety |
| [Identity & Brand](#identity--brand-every-test) | the Legal Entity and its founders, the Opening Date, positioning, purpose, Mission and Ambassador, the brand style, palette and inventory |
| [Business: Foundation & Engagement](#business-foundation--engagement-every-test) | Segments, Profiles, Offerings, Competitors and marketplaces, what each is asked, the channels and the customer journey |
| [Business: Infrastructure & Capability](#business-infrastructure--capability-every-test) | activities and their hours, founders and staff, time off, resources, suppliers and their costs, demand against capacity, the other Capabilities' pages |
| [Business: Financials](#business-financials-every-test) | costs, prices, funding, the cash flow and position, the forecast, the owner's minimum pay and the survival budget |
| [Strategy](#strategy-every-test) | the Strategy choices, dates and roadmap |
| [Business documents](#business-documents-every-test) | the documents, the Review and the export: every printed figure and word matches the app |
| [Workbook, Calendar & tools](#workbook-calendar--tools-every-test) | the Workbook and its Taskbook, the Calendar, Notes, Search, Settings, the Menu, the header, the Organisations page, the tour and the Beta questions |
| [Saving & examples](#saving--examples-every-test) | saving and loading, old answers brought up to date, undo, and the two example businesses page by page |
| [Shared screen parts](#shared-screen-parts-every-test) | tiles, dialogs, floating cards and links, cards, fields, rails and the shared controls every page is built from |
| [Design system & docs](#design-system--docs-every-test) | the look on the tokens, the design library, the documents naming only what exists, the Systems' Markdown, the house rules |

Two kinds of test sit in every group: **screen tests** draw a part in a test browser and press, type and read it as a founder would (open a tile, tick a box, add a card); **logic tests** run the rules without drawing, fast and exact about numbers and words. `examplePages.lumen.test.tsx` and `examplePages.quillfield.test.tsx` draw every page of both examples and compare them with a saved snapshot, so an unplanned change to any page shows up.

### What the tests do not check

A green run proves the logic, not the look: the simulated page has no real layout, so sizes, spacing and overlaps are left to the other checks.

| Check | What it catches | Command |
| --- | --- | --- |
| Layout check | sizes, gaps, alignment and overlaps in a real browser: the probe's desktop pages, and the rule table's walk (`tools/scripts/layout-check/rules.mjs`) on every Foundation page and layer from the phone to the widest window; on a pull request only the rows of the parts it changes, once in each screen group; every row at every size each night (`nightly.yml`); which written rule has a check is [Layout rule coverage](02-layout-rule-coverage.md) | `npm run check:layout` (one page: `-- --pages=<Page>`) |
| Screens comparison | every element's final style on every page, against main's, at the screen sizes a pull request names | `.github/workflows/screens.yml` (on pull requests) |
| Style lints | a colour, corner or gap outside the tokens; a shared control restyled elsewhere; unused CSS | part of `npm run verify` |
| Import boundaries | a shared part reaching into a page or an editor | part of `npm run verify` and the pre-commit hook |
| Docs checks | the generated parts of the rulebook out of date, a doc that breaks the documentation standard, a questions register out of step; this guide's list of every test out of step with the tests | `npm run docs:check`; `npm run docs:tests:check` |

The pre-commit hook runs four checks before every commit, in about 15 seconds: the types, the import boundaries, the CSS lint and the docs checks. A failure stops the commit.

The full description of each layer is in `docs/11-ai/03-toolchain-and-verification-playbook.md`.

### Every test, file by file

Every test is listed in its own words under [Every test, in detail](#every-test-in-detail), one part for each group above, folder by folder and file by file. The list is written from the tests themselves: after adding, renaming or removing a test, run `npm run docs:tests` and commit the guide.

## Every test, in detail

Written by `npm run docs:tests` from the tests themselves (`vitest list`); do not edit it by hand. Each test is listed in its own words under the describe blocks it stands in; `npm run docs:tests:check` (in `npm run verify` and CI) fails when a test is added, renamed or removed without this list.

The groups: [Law by country](#law-by-country-every-test), [Identity & Brand](#identity--brand-every-test), [Business: Foundation & Engagement](#business-foundation--engagement-every-test), [Business: Infrastructure & Capability](#business-infrastructure--capability-every-test), [Business: Financials](#business-financials-every-test), [Strategy](#strategy-every-test), [Business documents](#business-documents-every-test), [Workbook, Calendar & tools](#workbook-calendar--tools-every-test), [Saving & examples](#saving--examples-every-test), [Shared screen parts](#shared-screen-parts-every-test), [Design system & docs](#design-system--docs-every-test).

## Law by country: every test

What each country's law sets, for GB, IE, US, CA, AU and NZ: registrations and taxes, legal figures in force and their sources, staff pay, leave, overtime and holidays, contracts, product safety and room capacity.

### src/components/interview/editors/

#### CountryScenarios.test.tsx (24)

- **ten scenarios for GB, three of them the target audience** (4)
  - has the target audience's kinds of business in the country's classification
  - keeps each organisation's country, legal form, activity and positioning through the answer
  - shows the country, the legal form and the activity code with the scheme's name in the editor (the first two: a software business of the target audience and another of it)
  - shows the positioning answers ticked in the Positioning tile (the first two: a software business of the target audience and another of it)
- **ten scenarios for IE, three of them the target audience** (4)
  - has the target audience's kinds of business in the country's classification
  - keeps each organisation's country, legal form, activity and positioning through the answer
  - shows the country, the legal form and the activity code with the scheme's name in the editor (the first two: a software business of the target audience and another of it)
  - shows the positioning answers ticked in the Positioning tile (the first two: a software business of the target audience and another of it)
- **ten scenarios for US, three of them the target audience** (4)
  - has the target audience's kinds of business in the country's classification
  - keeps each organisation's country, legal form, activity and positioning through the answer
  - shows the country, the legal form and the activity code with the scheme's name in the editor (the first two: a software business of the target audience and another of it)
  - shows the positioning answers ticked in the Positioning tile (the first two: a software business of the target audience and another of it)
- **ten scenarios for CA, three of them the target audience** (4)
  - has the target audience's kinds of business in the country's classification
  - keeps each organisation's country, legal form, activity and positioning through the answer
  - shows the country, the legal form and the activity code with the scheme's name in the editor (the first two: a software business of the target audience and another of it)
  - shows the positioning answers ticked in the Positioning tile (the first two: a software business of the target audience and another of it)
- **ten scenarios for AU, three of them the target audience** (4)
  - has the target audience's kinds of business in the country's classification
  - keeps each organisation's country, legal form, activity and positioning through the answer
  - shows the country, the legal form and the activity code with the scheme's name in the editor (the first two: a software business of the target audience and another of it)
  - shows the positioning answers ticked in the Positioning tile (the first two: a software business of the target audience and another of it)
- **ten scenarios for NZ, three of them the target audience** (4)
  - has the target audience's kinds of business in the country's classification
  - keeps each organisation's country, legal form, activity and positioning through the answer
  - shows the country, the legal form and the activity code with the scheme's name in the editor (the first two: a software business of the target audience and another of it)
  - shows the positioning answers ticked in the Positioning tile (the first two: a software business of the target audience and another of it)

### src/components/interview/editors/legal/

#### LegalExpenseCard.test.tsx (14)

- **the Legal Entity expense in the value** (3)
  - has a Date, read as an ISO date
  - links exactly one card: an earlier answer with several keeps the first, and a fee whose card is gone becomes a card (one fee per card, 2026-12-28)
  - a one-time expense falls in the month of its own date, else the month of the formation
- **the Legal Entity expense card** (5)
  - sets the Date straight after the name, before the Cost
  - draws the Frequency filling its place beside the Cost, as the cost row's Frequency in the other floated cards (owner, 2026-12-09)
  - types the Date into the expense
  - asks no linked registration: the fee sits on its card (one fee per card, owner 2026-12-28), and one with no card is given one
  - keeps insurance out: its help sends insurance, licences and certificates to Documents & Rights
- **a card a legal rule made, with no official fee (owner, 2026-12-29)** (2)
  - does not open its Fees: no empty Price and Frequency
  - opens the Fees of a card the founder adds of a Type that has them
- **which card chooses its Type, and its Start date (owner, 2026-12-31)** (2)
  - a legal rule's card shows its Type as a record and its Start date as the registration's, not today
  - the founder's own further number chooses its Type: another Type makes it a card of that Type, keeping what it held
- **what cannot be in the Formation's date** (1)
  - says a registered company's date is not in the future, nor after the Opening Date
- **what a registration number may hold** (1)
  - takes digits only, no more than the country's, where its shape is digits

#### registrationsAndTaxes.test.tsx (15)

- **LegalEntityEditor registrations** (1)
  - heads one list of rows, each with its ×: the first moves the next up, the last leaves one empty row
- **LegalEntityEditor VAT** (1)
  - asks one tick, its number beside it, and reads a saved "not applicable" as not registered
- **LegalEntityEditor formation row** (1)
  - puts the Registration Date on the Organisation tile, left of the Opening Date, whether or not a registration number is given
- **LegalEntityEditor tax list** (1)
  - names the tax number and VAT beside their boxes, and heads only the registrations added, under them
- **LegalEntityEditor expense links** (1)
  - offers a legal requirement by its name alone, and asks the authority with no placeholder
- **LegalEntityEditor requirement type and free-text numbers** (2)
  - offers plain Type options beside the reference, the country's usual kinds in the Type's note, and Other for a legal form not listed
  - asks registration and tax numbers on one line, a text input that slides (owner, 2026-12-12: "keep it in a single line")
- **LegalEntityEditor VAT note** (3)
  - explains the consumption tax beside its tick, outside the label, with the UK threshold and its GOV.UK source cited
  - names the threshold the register holds for another country, with its own official source
  - gives no figure where none is verified
- **LegalEntityEditor Add to Legal Entity Expenses** (2)
  - ticking a requirement makes an expense named as it is and linked to it; unticking takes it away, undoably
  - ticks a saved requirement an expense already links to, and leaves the others unticked
- **LegalEntityEditor requirement note** (3)
  - names a requirement's note as the expenses name theirs
  - shows a return's next due day on its box, and the rule behind it in its Type "i" (the bookkeeping proposal, change 4)
  - asks a company its Year End after the Registration Date, filled with the law's default, and a sole trader none (Questions 7, 8a)

### src/framework/engine/financial/

#### employerCosts.test.ts (7)

- **employer costs by country** (7)
  - Great Britain: 15% above the Secondary Threshold, the Employment Allowance off first
  - Ireland: the lower PRSI rate up to EUR 552 a week, the higher above, the October 2026 rates
  - United States: Social Security to the wage base, Medicare on all, FUTA on the first $7,000
  - Canada: CPP above the monthly exemption, CPP2 past the YMPE, EI at 1.4 times; Quebec has no CPP here
  - the pension duty: GB 3% between the limits from GBP 10,000 a year, IE 1.5% from EUR 20,000, AU 12%, NZ 3.5%
  - New Zealand's ACC work levy: the main BIC code's unit rate plus Working Safer, per $100, up to the maximum liable earnings
  - Quebec: the QPP in place of the CPP, the QPIP and the Health Services Fund (the law by place proposal P2)

#### fairPay.test.ts (4)

- **the founders' top-up to a fair pay** (4)
  - tops an unpaid founder's hours up to the adult minimum wage
  - counts the salary typed, and nothing where it covers the hours
  - starts from the month the founder's pay starts
  - counts no founder whose work takes no hours, and each month by its own hours

#### parentalLeave.test.ts (10)

- **Parental days on the pay** (3)
  - gives the share of each month's working days on Parental leave, and nothing for Training or Holiday
  - stops that share of a monthly pay line in the forecast
  - leaves Great Britain's employer 8% of Statutory Maternity Pay, or nothing under Small Employers' Relief
- **holiday pay on hours that change** (3)
  - adds GB 12.07%, IE 8% and NZ 8% for irregular hours, and NZ 8% on a fixed term under 12 months
  - adds Canada's vacation pay by province on hours that change: 4%, Saskatchewan's 3/52, Ontario's where no province is known (the law by place proposal)
  - counts the holiday pay as pay for the employer's tax on it
- **a Staff card's Parental dates in the costs** (2)
  - stops the pay where the state pays the parent (a Galway café's barista)
  - adds no Statutory Maternity Pay line for a small British employer, who claims back 109%
- **the leave "i" by country** (2)
  - says who pays Parental leave, in the business's own country only
  - names holiday pay on hours that change only where the law sets a %

#### staffCheck.test.ts (4)

- **staffCheck** (4)
  - finds the Staff cards with their extra hours, never the founders' pay
  - gives each card's full cost a month from its Start date
  - is short when the Staff cards move break even later, or the cash below zero once they are paid
  - says nothing with no Staff card

### src/framework/engine/

#### KeyDates.test.ts (5)

- **the returns' next due days** (2)
  - give Lumen its VAT Return, accounts, Company Tax Return and Corporation Tax days
  - give Quillfield, a sole proprietorship, its individual return
- **the key dates the law sets** (3)
  - give a UK company's next confirmation statement, on its registration's anniversary
  - give the next change of the minimum wage where the business pays anyone, the state's or province's where it has one
  - give the product safety dates the activity codes start

#### overtime.test.ts (5)

- **the hours past the law's week** (3)
  - cost half as much again in the US past 40 hours a week, and in Ontario past 44
  - adds nothing within the week, where the law sets no rate, or where the pay an hour is not known
  - is a monthly line of the Staff card's own, which the employer's on-costs read as pay
- **the week by the place where the business works (the law by place proposal P2 and P3)** (2)
  - reads the province's week first, the country's after
  - pays New Brunswick's overtime at 1.5 times the minimum wage, so a pay above that adds nothing

#### Sources.test.ts (8)

- **accepted sources** (7)
  - accepts governments, universities and the named official bodies
  - rejects open-edit, commercial and explainer sites
  - reads the host without www and refuses plain http
  - writes a source as a Harvard reference, and cites it by author and year
  - lists every source once, in alphabetical order, as a reference list does
  - keeps every registered source accepted and dated
  - finds no external URL in the app outside the accepted sources
- **the references of the "i" (Interface 9, section 8)** (1)
  - cites every work of a "Based on:" line as {sourceId} of a registered reference

#### staffPerHour.test.ts (6)

- **a Staff card paid per hour** (3)
  - costs its pay an hour times its Working Hours each month, the same as that pay typed Monthly
  - counts every person on the card
  - does the same on an Admin Team card
- **a Staff card paid by the week or the year (Questions 19 s4.27)** (3)
  - costs a week's pay x 52 / 12 each month
  - costs a year's pay / 12 each month, never once a year
  - counts every person on the card

### src/framework/engine/legal/

#### Contracts.test.ts (6)

- **contractOf** (4)
  - is fixed-term once the card has an End date, whatever the plan
  - waits for 4 planned weeks before naming a contract
  - reads the same hours each week as permanent, a public holiday week included
  - reads hours that change week to week as irregular
- **contractName and contractLoading** (2)
  - names the irregular contract in each country's words
  - adds the 25% casual loading in Australia only

#### EmployerPlaceNotes.test.ts (5)

- **the Pay "i" by place** (5)
  - names each province's employer health tax line, and Quebec's own contributions
  - names the state unemployment tax in every state, and California's ABC test there only
  - names the state's payroll tax and workers' compensation, and Western Australia's own system for an employer that is not a company
  - names Ireland's Employment Regulation Order and the UK nations' farm wage orders by the main activity
  - writes no semicolon or em dash in any text (owner, 2026-12-27)

#### figuresChecked.test.ts (2)

- **the refresh's readings in the register** (2)
  - moves a row's check to the day the refresh found its value on the page, and so its next review
  - keeps a row's own check where the reading is older

#### figuresEvidence.test.ts (13)

- **the evidence behind each row of the figures register** (3)
  - has an entry for every row, on the row's own page
  - gives each entry its quote, time and fingerprint, or the reason it waits for a person
  - keeps no entry for a row the register no longer holds
- **the reader's quote** (4)
  - finds a number in the forms a page writes it, never inside a larger one
  - reads a page of many places by the part under the place's name
  - says nothing where the page no longer shows the value, or the value holds no number
  - takes the line that names a part first, and a date in the words a page uses
- **a next value announced on its page (owner, 2026-12-27: check a law on the day it changes)** (3)
  - finds a later year's line beside the quoted one, with a number the row does not hold
  - says nothing once the register holds the next value, nor for a past year's line
  - gathers every number a row holds across its dated values
- **the nightly refresh's change and log (the refresh proposal R4 and R5)** (2)
  - sees a changed figure where a line of the last quote now stands with another number, and only proposes it
  - keeps every change for good and the last 24 unchanged readings of a row
- **the reader on saved copies of pages (the refresh proposal R7)** (1)
  - finds a value its page shows, says when the page shows another, and leaves a page it has no copy of to a person

#### FiguresInForce.test.ts (5)

- **figures in force for an Organisation (Research 25 s6, R5)** (5)
  - lists a UK Organisation's minimum wage bands, VAT threshold and registry fees, each with when it came into force and was checked
  - adds the state's or province's own rate, and gives the same rows to every Organisation in one country
  - says an expected value and its basis once the published ones run out
  - lays each figure out for the "i" by date, one value a row with whom it is for first, never run together in one sentence (Interface 9 s8.9)
  - holds nothing for a country the register has no rows for

#### LawSources.test.ts (4)

- **the country law behind an "i"** (4)
  - cites an official page for income tax and employer costs in each of the six countries
  - cites nothing where the app holds no page for the country
  - cites the least to live on from the register's own source
  - names Scotland's Income Tax for a business working in Scotland only

#### LegalFacts.test.ts (6)

- **the legal facts read from the activity code** (4)
  - suggest the music licence for PPL PRS's sectors only, never online-only retail
  - read a regulated profession from the code, and leave it open without one
  - settle the personal details where the activity keeps more than staff, marketing and accounts
  - know a company form, for HSE40's family exemption
- **whether a registration date is asked** (2)
  - is not asked of a sole trader or a sole proprietorship in the six countries
  - is asked of a company, of no form chosen yet and of any other country

#### LegalFigures.test.ts (16)

- **the figures register** (14)
  - keeps every row sourced, checked and its values in date order
  - gives the value in force on a day, with when it started and when the next starts
  - gives the minimum wage by age and apprenticeship (gov.uk)
  - holds a Staff card's pay to the lowest legal rate and warns under the adult rate (owner, 2026-12-14)
  - gives the minimum wage in each of the six countries, a US state's beside the federal one
  - projects a figure past its last published value by the average of its last three rises, marked expected
  - projects by the law's formula with the official inflation forecast before the trend, and by an official estimate before both
  - holds the consumption-tax registration thresholds of the five countries that have one
  - says in the "i" when a value started, the next one, and when it was checked
  - holds the company registry fees and the Universal Credit standard allowance
  - clears a row once it is read again: never due on the day it is checked, on any day of the year (no repeat loop)
  - names, for each part of a value read on another page, a key the row holds and an accepted page (the US youth wage, Fact Sheet #32)
  - dates the next review and lists the rows due
  - dates a row's review on its next value's start where that comes sooner (owner, 2026-12-27: check a law on the day it changes)
- **the activity-code editions (Research 25 L1 to L5)** (1)
  - holds, for every list the app ships, the edition that list is built from, never projected
- **the least paid leave a year** (1)
  - holds each country's weeks, the US none, and reads the first value for a day before the register's

#### LegalStarts.test.ts (10)

- **registering as an employer (Questions 19 s4.28)** (2)
  - once a member of staff is paid, whatever the legal form, in each country
  - not for a sole trader's own drawings
- **the legal starts** (8)
  - make the yearly return each country's tax office asks of the legal form
  - make a UK limited company's filings, with the official fees, and PAYE once anyone is paid
  - make an Irish company's annual return with its official fee, and the incorporation fee while it is planned (S.I. No. 329 of 2025; owner, 2026-12-29)
  - make no incorporation fee once the company is registered, and only the yearly return for a sole trader
  - make a New York LLC's state items and the federal EIN; every other state its own row's
  - make each item once, by its rule or its name, and never one the founder removed
  - leave the examples as they are: Lumen holds its UK set, Quillfield, a sole proprietorship, its individual return
  - make a corporation's registration in the province where it works, where that is not its own

#### LegalSuggestions.test.ts (24)

- **the legal suggestions** (19)
  - say a US state's own sales tax registration where it sells goods, and send to the state's page only where its filings are not confirmed
  - find the month turnover passes a threshold, over 12 months or in one month alone
  - say Lumen's VAT is already registered, and suggest only what its answers leave open
  - say nothing for Quillfield, a New York sole proprietorship, a year on, and the fees' check once over a year old
  - ask employers' liability of a paid Staff card only, a contractor never, with HSE40's words for a limited company (GB11)
  - suggest the music licence where a Market / Pop-up channel holds public gatherings, with no question (GB18)
  - suggest each country's own music licence and page for the same stall, and none yet in the US and Canada (GB18)
  - say each kind's safety rules the activity code names, and the maker's duties, in place of GB16
  - follow each Physical product's kind once every one names it: Lumen's throws drop the furniture, children's and protective lines
  - say the hallmark and the zero rate from the Offering's kind
  - say product liability from the Offering's kind where no insurance card names it, and New Zealand's ACC
  - say Proposition 65 for physical products from a business working in California
  - say the working with children check of the nation where a Workshop teaches minors, and nothing for Lumen as it is
  - say the Children's code for a children's app of your own, not for a download a marketplace runs
  - say the e-publication zero rate and the professional and public liability lines the answers leave uncovered
  - say the small business rate relief of the UK nation where the premises are
  - say Northern Ireland's rules for goods
  - say whom Australia's Privacy Act covers, its turnover line from the register
  - say the own sales tax of the province where a Canadian business works, beside the GST, and nothing in an HST province
- **the consumption tax's registration day, each country's rule (Research 25 F34; plan P6)** (3)
  - GB: within 30 days of the end of the month it passes
  - IE 30 days, AU and NZ 21 days, from that month's first day
  - CA: over four quarters, 29 days from the end of the month after the quarter; past $30,000 in one quarter, 29 days from that month
- **Making Tax Digital for Income Tax from the forecast** (2)
  - gives the first tax year the forecast passes the line, and the 6 April a year after it ends
  - says nothing under every line, for a company, or outside the UK

#### MachineInstallation.test.ts (4)

- **what a machine needs before its first run, by the activity code and the country** (4)
  - reads each country's own scheme for the same work
  - names no connection for work whose machines plug in
  - gives every country a point for each connection, the check before first use, and an accepted page for each
  - keeps the check before first use without a code that needs an installer, and says nothing for a country it has no rules for

#### OfferingActivities.test.ts (3)

- **the Offerings against the activity codes (2026-12-18, G3 and G8)** (3)
  - reads what each code fits, in each scheme family
  - finds Lumen's Workshops outside SIC 13921, and fits them once 85520 is added; Quillfield's Offerings all fit NAICS 541512
  - narrows the Types to those clear codes cover, keeps a saved one, and starts where only one fits (N1, 2026-12-23)

#### PlaceOfWork.test.ts (4)

- **the place where the business works** (4)
  - reads the US state from the ZIP code, the last one in the address, a ZIP+4 too
  - reads the Canadian province from the postal code's first letter, and keeps X for the two territories that share it
  - reads the Australian state and the UK nation from the postcode
  - takes the place from the address over the place of formation, and keeps the place of formation where the address names none

#### ProductSafety.test.ts (5)

- **product safety read from the activity code** (5)
  - names a kind and the kinds its products often are, by the scheme of each country
  - lists every kind an open code can hold, and gives the seller's duties to a shop
  - says nothing for a code outside the ten kinds, an empty code or a country without rules here
  - writes the i: a lead, a point a kind in the country's words, and the duties of the kind of code
  - gathers the organisation's named kinds for the Legal lines

#### PublicHolidays.test.ts (16)

- **the public holidays register** (9)
  - works Easter out for any year
  - gives GOV.UK's bank holidays for 2027, the weekend days moved to the next weekdays
  - gives Ireland's ten public holidays, St Brigid's Day on the first Monday in February
  - gives the 11 US federal holidays, a Saturday's on the Friday before (1 January 2028 on 31 December 2027)
  - gives the provinces' own lists, as their governments list them
  - gives each Australian state's list as Fair Work does, the extra Monday where the state adds one
  - adds Queensland's show holidays: Brisbane's by its rule, the other areas by the year's dates
  - gives New Zealand's holidays, Mondayised, Matariki from its Act, and each region's anniversary day
  - cites an official page for every list and lists none as due before its review day
- **whose holidays, read from the Legal Entity** (3)
  - reads GB's nation from the postcode's area, and needs one
  - takes the US federal list and the Canadian province already asked
  - reads Australia's state, with Queensland's show area, and New Zealand's region from the postcode
- **whose holidays on the user's own Calendar, read from the device's time zone** (4)
  - takes the one place a zone is kept in
  - where a zone is kept in more than one place, an organisation's place among them, else the national list
  - gives nothing outside the six countries
  - lays each holiday on the Calendar from last year to three years on, the substitute days named

#### RegistrationCards.test.ts (7)

- **the Registrations & Compliance cards** (7)
  - Lumen & Loom: the app's three cards first, a fee on each card that has one, nothing required left empty
  - a legal rule's card shows its Type as a record and is dated by the registration; every card of the founder's own chooses its Type (owner, 2026-12-31)
  - Quillfield: a sole proprietorship has no registry card; the Assumed Name card holds its fee; the Sales Tax card is not registered
  - splits a card with two fees in two: the second becomes a card of its own, named by it, the first left as it was
  - reads today's Types into the six
  - flags what a card lacks: the app's own from the start (owner, 2026-12-28 22:51 UTC+2), a founder's only once it holds something
  - says a fee's day on its tile: Due the next time from today, Paid once passed or ended

#### returnDays.test.ts (8)

- **the days the returns are due (the bookkeeping proposal, change 4)** (8)
  - gives a UK company its VAT, accounts, tax return and tax days, counting months as the law does
  - gives a UK company's first accounts 21 months after registering where the first period runs over a year
  - gives a sole trader the individual return of the country's tax year, and a company none
  - gives each country's company return from its Year End
  - shows no day the register does not hold, nor one without a Year End
  - gives a US partnership or an LLC with several members the partnership return
  - gives each country's VAT or GST day
  - names the return each rule's card stands for

#### RoomCapacity.test.ts (1)

- **the i beside Max** (1)
  - says in a few words, by country, what sets the most people a space may hold

#### sourcesCheck.test.ts (11)

- **the sources checked again each night** (11)
  - gives every checked channel fee its provider's own page
  - reads a Cardiff potter's Etsy rates, the US states' fees, each funding scheme's amounts and the asset lives' pages
  - reads again each country's forms & guides page the Bookkeeping card offers (the bookkeeping proposal B7)
  - finds a Galway jeweller's Etsy rates as held, and lists a changed rate at once
  - lists a page that has changed since it was last read, until a person reads it again
  - leaves a page a machine cannot read to a person once it is due, 90 days after a fee's check
  - reads a fee the state's page gives as its parts, Florida's $35 filing and $35 agent, and Hawaii's $50 and $1 archives fee
  - leaves a Savannah florist's Georgia fee to a person at once when one of the state's pages could not be read
  - reads a Columbia bakery's South Carolina fee in the statute's words, $10 filing, a $100 tax and the $25 licence fee
  - reads Futurpreneur's $75,000 on its Startup Program page beside its eligibility page
  - keeps an entry for every reading in the evidence, a page address with each

#### staffPayPeriods.test.ts (8)

- **a Staff card's pay periods** (3)
  - offers each country its own periods
  - reads every period as a month's pay
  - reads every period as an hour's pay over the Working Hours
- **the age read from the pay (Questions 19 s4.27)** (2)
  - names the oldest band whose rate the pay meets
  - says nothing at the adult rate, under every rate or with one rate
- **the least pay in the period typed (Questions 19 s4.27)** (1)
  - gives an hour's rate as the week's, month's or year's for the Working Hours
- **the dated starting rates (Questions 19 s4.27)** (2)
  - ends New Zealand's starting-out rate after 6 months and the US youth wage after 90 days, from the Start date
  - lets the US youth wage stand only where the state sets no more than the federal rate

#### UsStates.test.ts (11)

- **US_STATES rows** (2)
  - has 51 rows with unique codes, DC included, alphabetical by name
  - gives every row a checked date and at least one https source
- **usStateOf** (2)
  - finds a state by code or name, case-insensitive and trimmed
  - finds nothing for an empty or unknown subdivision
- **sales tax family** (1)
  - has no statewide sales tax in AK, DE, MT, NH and OR, and one everywhere else
- **publication family** (1)
  - asks for publication only where the research confirms it
- **biennial reporters** (1)
  - reports every two years in AK, CA (LLC), DC, IN, IA (LLC), NE (LLC), NM (corporation) and NY
- **fixed taxes** (2)
  - gives California the $800 fixed tax for both forms
  - leaves out the Delaware LLC annual tax, where official pages conflict
- **amounts** (2)
  - writes every amount as plain dollars in digits
  - marks every formation and publication fee as one time

#### workingWeek.test.ts (5)

- **workingWeek** (5)
  - reads a week where the country pays by the week, a month in Great Britain or for a Monthly pay
  - keeps the hours a month: a week is x 52 / 12
  - holds the box at a hard limit only: Ireland 48, the Northwest Territories and Nunavut 60
  - names each country's own week and sick pay in the "i", each figure laid out by date with one value a row (Interface 9 s8.9)
  - names a state's or province's own paid sick leave, laid out by date with one value a row (the law by place proposal, Interface 9 s8.9)

#### yearEnd.test.ts (3)

- **a company's first year end** (3)
  - is asked of a company, not of a sole trader, a partnership or an LLC
  - is filled with the law's default where the law sets one
  - takes the day typed over the law's, and is empty where the company chooses and has not typed it

#### YearPeriods.test.ts (4)

- **the year's periods register** (4)
  - works each period's 2027 and 2028 dates out from its rule
  - names a festival for each religion the census counts as its own group, with its share, and none where the census asks no question
  - leaves out a year its source has not set, and lists every period once its review day comes
  - cites an accepted source for every period in every country (Research 1 s2.1)

## Identity & Brand: every test

The Identity and Brand Systems: the Legal Entity and its founders, the Opening Date, positioning, purpose, Mission and Ambassador, the brand style, palette and inventory.

### src/components/interview/editors/

#### AssetPreviewImage.test.tsx (2)

- **a brand file's preview, whole** (2)
  - widens an SVG's viewBox to everything it draws, a wordmark past its frame included
  - leaves an SVG that draws inside its frame as it is

#### BrandInventoryEditor.test.tsx (9)

- **BrandInventoryEditor, Icon & Logo** (7)
  - asks for one icon and one logo, each an SVG or a PNG
  - shows a second set's files in the one set while it is empty
  - removes with the ×, keeping an older file saved but not shown
  - refuses a file that is not an SVG or a PNG, or is over 50 KB, with a message
  - stores an uploaded PNG as the mark's one file
  - keeps a description of the logo and icon, a Notes field behind its tick
  - explains SVG, PNG and PDF at the end of the upload bullet
- **BrandInventoryEditor layout** (2)
  - puts each image beside ONE holder of its name and description
  - sets the Icon's description beside the Icon, and shares the rows across the columns

#### BrandStyleEditor.test.tsx (19)

- **BrandStyleEditor as tiles** (4)
  - opens a colour's floating card from the Colours tile without an error
- **BrandStyleEditor limits** (1)
  - refuses a size over 120 px and anything but hex in a HEX box
- **BrandStyleEditor cards** (3)
  - names a colour in its card head and reads it folded, with its role
  - adds the next free role, and removes one keeping what it holds, with an undo
  - moves a card to another role without losing either role's values
- **BrandStyleEditor Text Hierarchy** (6)
  - explains every level in one "i" on the section's first guidance line, none in the box
  - draws each level's name at the size in its box, within its range
  - keeps a size within the range its "i" states when the box is left, quietly
  - steps by 1 with the arrow keys and the wheel (5 with Shift), within the range
  - fixes each level's row at its largest size, so a size typed moves nothing
  - asks each size in a square box, the value centred
- **BrandStyleEditor optional fields and tint** (2)
  - asks a colour's and a typeface's Usage behind a tick
  - tints a folded colour card no further than keeps its text at 4.5:1
- **brandStyleSectionsEmpty** (1)
  - counts a colour only with a whole HEX, and a size only from 8 px
- **BrandStyleEditor colour and typeface cards** (2)
  - sets Role and Colour beside their controls, the contrast inside the Colour's note
  - names a typeface's note Usage, as a colour's
- **BrandStyleEditor as tiles** (4)
  - is four large tiles: Colours, Typography with the Text Hierarchy, the Icon & Logo and the Brand Images
  - draws every colour as a block on the Colours tile, and each colour's box in its dialog covered with it, carrying its name, role and code
  - keeps the Text Hierarchy as its table under the typefaces, in the Typography tile's dialog

#### FoundersProfileEditor.test.tsx (9)

- **FoundersProfileEditor founders** (9)
  - draws one card per named Legal Entity founder, named and numbered as there
  - points to the Legal Entity while it names nobody
  - starts the cards folded, with the roles under the name, and folds them all at once
  - asks each question with its note
  - takes as many Key Achievements as there are, and takes an empty line away
  - asks Skills, Expertise & Qualifications as a numbered list, each line typed at its end
  - moves a line's type with it when the line is dragged
  - shows skills saved as plain lines, untyped, with nothing lost
  - seeds a founder saved on the Legal Entity with roles and experience, and saves it as its own

#### LegalEntityEditor.test.tsx (34)

- **LegalEntityEditor folding** (3)
  - puts Expand all on the subsection's heading row
  - starts requirement cards folded and opens a new one
  - shows a folded requirement's name in its head and the rest under it
- **LegalEntityEditor number limits** (2)
  - rounds ownership to two decimals, and no minus sign in capital (owner, 2026-12-08)
  - takes a Formation Date no later than today
- **LegalEntityEditor founders & ownership** (3)
  - asks each founder's name, ownership and capital, and no longer roles or experience
  - keeps roles and experience saved before, for the Founders Profile to take
  - never clears a founder with a profile when a one-owner form is chosen
- **LegalEntityEditor chained answers** (1)
  - freezes where the organisation is, its legal form and its registration authority until a country is chosen, keeping what they hold
- **a Legal Entity requirement's or expense's name** (1)
  - is edited in the card's head, beside its number, and wraps and grows as every card's name does
- **LegalEntityEditor where it is** (8)
  - asks Country, then one Address box of lines holding the street, city and postcode saved before
  - names a US address's code the ZIP Code, and a UAE address none
  - asks the activities in the Performer pattern: the + in the first row, the x in the others, and only the primary required
  - names every level as the country's own scheme does, the first level too (Sector and Subsector in the United States)
  - makes no expense when the founders' capital is switched on: only a requirement's own tick makes one
  - takes up to four activities: the + goes at four
  - folds a finished activity to its code (with the scheme's initials) and its last category, and shows the saved ones folded
  - saves only the final code, and a change of country empties every activity
- **LegalEntityEditor as tiles** (7)
  - is one master tile, Registrations & Expenses (the Organisation and Founders & Ownership are tiles of Definition & Purpose; owner, 2026-11-09; the plan of 2026-11-18, step 3)
  - has no Capability tile, with the Founders Profile given too: the skills the business still needs are asked on Capacity & Delivery (owner, 2026-11-16 20:25)
  - opens a one-owner form's founder card straight: the name a cell, the capital an optional tick beside it that takes only a figure, no number, no ownership table
  - opens Registrations & Compliance as one run of cards, a fee on its card, with one Add card (owner, 2026-12-28)
  - lists every expense and every founder on their tiles, no display cap (the list scrolls; owner, 2026-11-09)
  - Lumen & Loom (UK): the Registrations & Compliance tile lists its cards in the dialog's order and words, the numbers' cards first
  - Quillfield (US): the Registrations & Compliance tile lists its cards in the dialog's order and words, the numbers' cards first
- **LegalEntityEditor the country, the legal form and the activities (the six countries and Other)** (3)
  - lists the six countries and Other; Other opens the list of every other country
  - gives Other the four generic legal forms and the typed activities; a country of the six keeps its own
  - saves a typed activity with its code, and reads it back
- **a legal form's full name beside its short words (owner, 2026-12-23: "set the full name of the Ltd next to it")** (2)
  - names the words the short ones leave out, and nothing for a name with no brackets
  - writes it in the box after the short words, never on a line under the box (owner, 2026-12-23 evening)
- **LegalEntityEditor: a change of country empties the state and the address** (2)
  - empties the address and the state the instant the country changes, and keeps them when the same country is chosen again
  - keeps the state, the legal form and the activities when the same country is chosen again (Questions 4, section 9)
- **the founders' ownership as the person reads it (owner, 2026-12-08: three equal owners show 33.33% and make 100%)** (2)
  - reads equal shares typed to 2 decimals as the whole
  - keeps a total that is really short or over

#### OpeningDate.test.tsx (11)

- **the Opening Date field** (4)
  - stands on the Organisation tile, in the right column before the Activities, and hands the date on
  - is no longer a setting of the Global Settings' financial plan
  - shows the plan's first month, worked out, with nothing to pick
  - is no longer a field of the Financial Foundation page
- **the Opening Date in the Global Settings** (1)
  - is kept as an ISO date, and nothing else
- **a card split at the Opening Date (rule C1)** (6)
  - rent of 1,500 from 3 months before the opening is 4,500 before it, and runs past it
  - stops at the End date when that comes first
  - a one-time cost dated before the opening is wholly before it; one dated from it is not
  - an annual cost counts a twelfth for each month before the opening
  - counts nothing without an Opening Date, a Start date, or a counted amount
  - the cost lines carry the dates of their cards

### src/components/interview/editors/foundation/

#### identityLink.test.ts (7)

- **the buyer the Segment card follows** (7)
  - is the relationship chosen
  - is read from the buyer's category, then the audience, where no relationship is chosen
  - makes a Segment of one kind where the buyer is not known: businesses with the Business Data key, people without
  - settles a Segment's answers against Identity as it is now, so a change in Positioning leaves no old answer in the documents
  - reads each Segment's end user from its own relationship: B2C Direct and B2B Proxy (S9; owner, 2026-11-08)
  - offers a business Segment's end user only working ages (owner, 2026-11-08; no retirees, phase 5)
  - takes the user's life stage that fits where only one does, even if it was never saved

### src/components/interview/editors/legal/

#### earlyPositioning.test.tsx (21)

- **LegalEntityEditor organisation columns** (1)
  - keeps where the organisation is on the left (name, country, address) and what it is and does on the right (Legal Form, Opening Date, Activities) with the Description below both, with no Customer or Market type
- **LegalEntityEditor Early Positioning questions** (1)
  - asks the seller and buyer relationship (B2C and B2B only), the audience, the buyer's category and the purpose, one choice each, and the audience follows the model
- **LegalEntityEditor Early Positioning limits by business stage** (3)
  - takes one choice while planning and launching, two in the outcome from launching, two in each while managing: the others locked, a note beside the label
  - reads an older answer: one id, or "both" as business-to-business and business-to-consumer
  - reads an older answer without what the first version leaves out: B2G, G2B, a multi-sided market, the Proxy audience and the two End User questions it no longer asks
- **The name of the positioning tile follows the business stage** (1)
  - is Early Positioning while planning and launching (and before a stage is chosen), Core Market Positioning while managing, Corporate & Portfolio Positioning while growing
- **LegalEntityEditor Early Positioning: the buyer's category and the End User** (6)
  - asks the End User only of a Proxy or Dual-Intent Buyer, and drops its answers with it
  - offers only the buyer and user relationships that can be the buyer's category, the user's life stage to a consumer buyer only
  - offers no Other relationship, but shows a saved one until it is unticked (owner, 2026-11-09)
  - takes a relationship that no longer fits away with the change of category
  - no longer asks the outcomes (2026-11-08: O4 owns the buyer's, the Segment's End user part the end user's), and keeps an end user's outcome saved before as the Segment's start
  - limits the End User's relationship by the stage, as the audience is limited
- **LegalEntityEditor Early Positioning: the two columns and the order of the purposes** (5)
  - asks every question before the purpose on the left (the relationship, the buyer's life stage, the buyer's category, the End User) and the purpose, the differentiation and the outcome on the right
  - groups the questions by relationship with both chosen: the consumer buyer's on the left under the first question, the business buyer's on the right above the purpose
  - keeps the order of the end user's outcomes and of the differentiations for the Segment, where they are asked now: the purposes chosen first
  - offers the purposes that fit the buyer, the most relevant first, and leaves out the ones that are generally less directly relevant
  - keeps a purpose that was chosen even when the answers above no longer make it relevant
- **LegalEntityEditor Early Positioning: the user of a parent, and the life stages of the buyer and the user** (4)
  - offers a parent or legal guardian only a minor or a young adult as the user
  - takes an adult or a senior user away when a parent is chosen
  - offers the purposes of the buyer's and the user's life stage: a student buying for a minor has no business growth
  - does not offer the Commercial & Professional to a Student or Young Adult buyer

#### fitPositioning.test.ts (13)

- **the Positioning answers follow the business stage** (4)
  - keeps answers that fit the stage, and returns the same object
  - keeps a question with more answers than the stage allows, as it was
  - keeps the purpose over the limit, like the outcome
  - leaves a growing business free
- **fitPositioningToStage: the buyer's category and the End User** (9)
  - keeps the End User's answers that fit the stage
  - keeps a group with more answers than the stage allows, and the others
  - keeps the End User for a Dual-Intent buyer too, and drops it for a Direct Buyer
  - asks the user's life stage of a consumer buyer only, and the business relationships of a business buyer
  - drops the buyer's category of a relationship that is no longer chosen, and the End User with it
  - takes a relationship that cannot be the category away: a partner is not a Proxy Buyer's
  - keeps the user's outcome only while a buyer is a Proxy or Dual-Intent Buyer, over the stage's limit too
  - gives a parent or legal guardian a minor or a young adult as the user: an adult or a senior goes
  - takes the Commercial & Professional away from a Student or Young Adult buyer

#### positioningIds.test.ts (5)

- **the ids of Early Positioning (design Questions 4): the lists the user sees, the ids a saved answer may hold, and the words of the exports agree** (5)
  - holds the lists of the editor to the ids the reader accepts
  - has words for every id, for the exports and the tile
  - reads an older End User answer: the three relationships stay, the ages fold into the four life stages, the other two questions go
  - reads an older answer to what matters most as the outcome for the user
  - keeps the audience Enterprise or Public Sector: the scale is the app user's audience

### src/components/interview/editors/purpose/

#### PurposeChoices.test.tsx (8)

- **the Mission's and the Vision's questions, PB14 to PB19** (6)
  - draw the Mission's three questions and write its draft into an empty Mission
  - draw the text itself as a labelled box, always shown, with no tick to hide it
  - ask PB19 last in the Mission and write its sentence into the draft
  - draw the Vision's two questions and write its draft into an empty Vision
  - ask the Vision by the year the Opening Date gives, and start its draft with it
  - never write into a Mission the founder wrote
- **the Values' kinds, PB13** (2)
  - start a line of the Values for each kind ticked, in empty Values
  - never write into Values the founder wrote

### src/framework/engine/

#### BrandInventory.test.ts (6)

- **the Brand Inventory's one icon and one logo** (6)
  - shows a mark's own file first
  - shows a second set's file while the one set is empty, SVG before PNG
  - keeps the second set as saved, even once the mark has a file of its own
  - shows nothing for a file removed by hand, but keeps the older one saved
  - loads an answer saved before the description with it empty
  - exports the one file of each and the description

#### BusinessStage.test.ts (13)

- **the business stage from the Opening Date** (2)
  - is planning before the Opening Date and with none, launching from it, managing from 12 months after it, growing from 24
  - follows a changed Opening Date at once
- **what the Review says of the stage's time** (2)
  - says the time left to the opening while planning, and that planning started at the Plan Start
  - says how far into the window the launching, the managing and the growing are, and what is left
- **the stages' durations** (3)
  - move the stages: the opening, then Launching, Managing and Growing for as long as each is set
  - sum into the ends of the windows, the Growing years counted as twelve months each
  - change what the Review says: the launching's months
- **Planning's months** (1)
  - run from the Plan Start to the Opening Date, whole months, none where either is missing
- **the key dates of the plan** (3)
  - **the key dates** (3)
    - are the plan's start, the registration, the opening and the ends of the stage windows, in time order, each behind or ahead
    - leave out a date that is missing, and the windows with no Opening Date
    - say how far each is: today, days, months, years
- **months later, as the calendar and the law count them** (2)
  - never makes a day the month does not have (31 January and a month: 28 February)
  - ends a period on the month's last day where it starts on one (Companies Act 2006 s443)

#### DifferentiationFromOpenings.test.ts (5)

- **the crosswalk from a K10 opening to a Differentiation** (2)
  - maps the openings that set the offering apart, and no other
  - orders the Differentiations by how many ticks argue for them, then by the first ticked
- **the K10 ticks start the Segment's K14** (3)
  - starts it where neither the Segment nor Positioning answered, within the stage's limit
  - lets a saved K14 win, even cleared, and Positioning's saved answer start it first
  - starts nothing from openings that argue for no Differentiation

#### FoundersProfile.test.ts (10)

- **the Founders Profile page** (3)
  - is the Identity System's fourth section, after Legal Entity
  - stores an object from the start, takes one number, and is never incomplete
  - never holds the Identity System up
- **founders' profiles and the Legal Entity saved before them** (7)
  - a named founder without a profile takes the Legal Entity's roles and experience
  - years saved in a box of their own move to the start of the experience, unless it starts with them
  - the page is seeded once, and loses nothing
  - keeps every Key Achievement: there is no cap
  - reads skills saved as plain lines as untyped entries, and an unknown type as none
  - lists skills by type, in the page's order, each after its type, the untyped last
  - gives the Business System's founders their roles from the profile

#### Palette.test.ts (12)

- **the palette** (8)
  - has seven named colours, each clear of the others on the wheel
  - takes the colours closest to the app's blue first, the warm ones last
  - draws a stored arbitrary hue as the nearest palette colour
  - leaves a Segment's stored hue alone and draws it from the palette
  - gives a new thing the next palette colour after its neighbour's
  - cycles through all seven, in priority order, before repeating, and never matches its neighbour
  - skips to the least-used colour once some are taken twice
  - gives new Segments and Themes palette colours only
- **the palette's contrast** (4)
  - warms the grounds toward the paper in sepia only
  - holds every label at 4.5:1 on every ground, light
  - holds every label at 4.5:1 on every ground, dark
  - holds every label at 4.5:1 on every ground, sepia

#### PurposeRelevance.test.ts (13)

- **the relevance of a purpose to the buyer (the owner's tables of 2026-10-30)** (13)
  - says nothing, and keeps the list as it is, until something is answered
  - reads the seller and buyer relationship table: Business Growth is a business purpose, Entertainment and Everyday Needs are consumer ones
  - reads the buyer's category table when a category is chosen: a Direct Buyer does not gift, a Proxy Buyer does
  - reads the buyer and user relationship table of a consumer buyer first: a friend does not buy for productivity, a Commercial & Professional buyer does not buy entertainment
  - puts the primary purposes first, then the possible ones, then the rest, and takes none away
  - reads the table of the buyer's and the user's life stage first, and the next table for the three purposes it does not cover
  - reads the owner's table of the audience scale and the business buyer's category first for a business buyer
  - orders the differentiations by the business buyer's audience scale and category
  - reads the owner's tables of the business buyer and user relationships before the audience scale
  - says which differentiations the purposes chosen drive
  - says which differentiations a business buyer and user relationship drives
  - says which outcomes the purposes chosen drive for the user
  - makes the life stages, once both are answered, the first key of the differentiations and the outcomes

### src/framework/engine/choices/

#### AmbassadorChoices.test.ts (8)

- **the Ambassador's choices** (8)
  - keeps known ids and ratings only; a key never set stays missing, so its start keeps following
  - is one character until Managing, then 2 (K14's pattern)
  - starts BA4 and BA6 from the first character, and keeps a rating the founder set
  - says BA4 in words: a 3 left out, both at 3 balanced
  - takes the two tone rows furthest from 3, a tie in the rows' order, never a 3
  - writes the drafts and the Business Plan's line (Questions 11, section 3)
  - offers BA9 the Values by their ids, keeps a tick on a Value still there, and writes the Lasting impression (Questions 11, BA9)
  - puts the trade's own terms first only where every Segment is a business

#### MissionChoices.test.ts (13)

- **the Mission's and the Vision's drafts** (6)
  - write the Mission as "For [who], we [what], so that [why].", the customers first, a part left empty dropping out
  - keep "they" after the people it means where the answer to PB15 ends in its own phrase (the fault of the old order, "... how they work for small firms")
  - add PB19 as its own sentence, "We also help [PB19].", only when it is answered
  - write the Vision as "By [year], [customers]. We will be [business].", "In five to ten years" with no year
  - take the Vision's year from the end of the Growing window, at least three years from today, none with no Opening Date
  - ask PB17 by the year, or in five to ten years without one, its example in the future tense
- **the Values' kinds and the drafts that follow them** (2)
  - keep known kinds only, two at most, and start a line for each
  - start a Principle under each Value, and the Manifesto from the Values and the Philosophy's first sentence
- **the Mission's paragraph from the Organisation and the Positioning (owner, 2026-12-24: "read and flow naturally, without brackets")** (5)
  - says what the business is and does, then whom it sells to and what it helps them do, in two plain sentences
  - has no brackets, colons or slashes, and says only a buyer who buys for someone else
  - reads naturally for every list's titles and every mix of answers
  - drops what is not given, and says nothing with nothing given
  - says each kind of work by a plain verb, in all six lists, and a long list by its first two things

## Business: Foundation & Engagement: every test

Who the business sells to and how: Segments, Profiles, Offerings, Competitors and marketplaces, the questions each is asked, the channels, the customer journey and its suggestions.

### src/components/interview/editors/

#### BusinessEngagementEditor.test.tsx (27)

- **BusinessEngagementEditor folding** (6)
  - starts the per-Offering blocks and the page sections open (they are content)
  - has a single Collapse all for Customer Relationship (the items start open)
  - starts Channel Categories open, with a subchannel count
  - folds and opens every Channel Category with Collapse all and Expand all channel categories
  - shows the References on the card, with the fold arrow beside 1. SEGMENT and no Show / Hide button
  - opens a newly added Channel Category
- **BusinessEngagementEditor number limits** (1)
  - refuses a keystroke that would take Buy (%) over 100
- **BusinessEngagementEditor formula references** (1)
  - shows the sales funnel formula beside a counted result
- **BusinessEngagementEditor what if (Questions 18, section 3, C11)** (1)
  - links the Assumptions' "i" to the Funding dialog, where what it would take is worked out
- **BusinessEngagementEditor offering picker** (3)
  - tells apart and records two Offerings with the same name
  - never offers to remove a channel's last Offering
  - gives a new channel every Offering, with nothing to remove
- **BusinessEngagementEditor Engagement Strategy (2. Customer Relationship)** (1)
  - shows the Engagement Strategy as a table: a column for each stage (no fold arrow, its channels in an "i"), a row for the Goal and one for the Approach
- **BusinessEngagementEditor starts from Page 1 (phase 5f, 2026-11-09)** (2)
  - reads Customers Buy from the Offering's O3, shown as the terms say it (owner, 2026-11-13 16:50)
  - keeps the terms over an answer saved before: a retainer is bought every month
- **BusinessEngagementEditor without a physical item (Questions 2, 11.7)** (1)
  - offers Retail & Wholesale whatever the Offerings, a service's too, where the answers suggest it (owner, 2026-12-27: no hiding without a physical item)
- **Customer Engagement follows the Foundation (Questions 17, section 3)** (5)
  - suggests a channel from how the customers discover you, in the one grid of channels, and pressing it adds that channel at its stage
  - links a subchannel tile's Offerings only where they have cards of their own (owner, 2026-11-16 14:24)
  - says in the first Discover or Purchase stage's "i" that no Sales Forecast counts its customers, only on a channel that could bring them (owner's screenshot 2026-12-16 15:14 UTC; the "i", 2026-12-19 14:12 UTC+2)
  - lists no Removed channels: an answer-made subchannel the founder removed is simply gone and is not made again (owner, 2026-12-19 11:46 UTC+2)
  - makes the Customer Sources the Foundation proposes, as the channels are, with no add of its own; a removed one comes back from Removed (owner, 2026-11-16 19:18)
- **every Offering has at least one relationship type (owner, 2026-11-13 00:29)** (2)
  - gives an Offering with no answers Personal Assistance, its card with no x while it is the only type; a second type is a card of its own, with its x
  - makes Personal Assistance of a direct way to reach you for help, and keeps a type of the founder's own, named (owner, 2026-11-16 19:18 and 2026-12-17)
- **a Customer Source's choices narrowed by the earlier answers (owner, 2026-11-13 13:56)** (1)
  - lists the channels serving the Offering and the source kind its channel's customers come by; All lists every one; a chosen channel fills an empty kind
- **a Customer Source's kind narrows its channels (owner, 2026-11-14 11:15)** (1)
  - lists every channel that serves the Offering on its first source
- **no Removed lists on Customer's Relationship and Sales Forecast** (2)
  - opens a lone type's card at once from its Offering's tile while nothing is removed (owner, 2026-11-14 13:54; kept 2026-11-16 19:18)
  - makes a source again while its answer stands, with no Removed list or x; a relationship dialog lists no removed type

#### BusinessFoundationEditor.test.tsx (28)

- **BusinessFoundationEditor folding** (4)
  - starts Profile cards collapsed but the Segment open
  - opens a newly added Profile
  - proposes Profiles by buying role for a business Segment, each added once with its name
  - expands all Profiles in a Segment
- **BusinessFoundationEditor industry outlook** (3)
  - asks it with Market Size, in one box, as choice questions and no free text
  - moves an outlook saved in its own box into the Market Size box
  - loads a Segment saved without it unchanged, and never counts it as missing
- **BusinessFoundationEditor page order (owner, 2026-11-08)** (2)
  - puts the Offerings before the Value Proposition: in the tiles, the subsections and the instructions
  - points the Offering's instruction at the Profiles' needs, not at the Value Proposition that follows it
- **BusinessFoundationEditor follows the Identity answers** (3)
  - asks people's Demographics and not Business Data for a B2C seller
  - asks Business Data without its tick, and not Demographics, for a B2B seller
  - makes the first two Segments for the user, People then Businesses, when both relationships are chosen
- **BusinessFoundationEditor asks its questions** (2)
  - saves a choice on the Segment, and offers the age terms of the Positioning life stage
  - has no free-text box in a box of the Segment's Description
- **BusinessFoundationEditor asks the questions that left Positioning** (5)
  - asks the Differentiation once for the Segment, in its Competitors column after the Competitor cards, started from Positioning; a tick is saved on the Segment
  - asks the end user's outcome in each Profile's end-user part (E4) only where the Segment has an end user, no longer on the Segment
  - splits a Proxy or Dual-Intent Segment's Profile into the buyer and the end user; a Direct Segment's keeps its three sections
  - starts the Differentiation from the openings ticked on the Competitors where Positioning saved none, in the question's own order (Questions 14, K14)
  - asks one Differentiation as a radio while planning
- **BusinessFoundationEditor places the Segment's End user part** (1)
  - right after Demographics on a people Segment, and right after Business Data on a business Segment (the boxes of each column in their order)
- **BusinessFoundationEditor's Offering card order** (3)
  - draws the needs addressed as the first band of Customer Benefit, then O8 and O4; Function asks the end result; How do they buy it? opens Purchase & Delivery
  - draws two sections, Description (Function, Customer Benefit, Content & Scope) and Terms & Service (the other three boxes), and keeps the Notes in the one Description
  - titles the Competitor's SWOT section SWOT Analysis
- **BusinessFoundationEditor holds questions back while Planning** (1)
  - hides Box 1, 5, Box 4, 4, K3 and O16 while Planning, shows them from Launching, and keeps their answers
- **BusinessFoundationEditor Value Proposition layout (owner, 2026-11-09)** (1)
  - reads the text first, then Emotional and Social Needs side by side, one band each in two columns
- **BusinessFoundationEditor's Segment title (layout rules, section 9, "Tile title")** (1)
  - carries the full name as its tooltip, and is one line cut by an ellipsis that ends 12px before the x
- **the eye of an Offering (Questions 16, "The eye"; Design 2 s6, "The eye switches a card off")** (2)
  - switches an Offering off and on: its card frozen and grey, the last one counted kept on
  - draws the struck eye on a filled box, and its gap in the box's fill

#### OfferingInfo.test.tsx (2)

- **An Offering's "i" beside its name (owner, 2026-12-15)** (2)
  - glues the i to the shown name and opens what Foundation & Engagement records of the Offering
  - draws no i for an Offering with nothing recorded

### src/components/interview/editors/engagement/

#### customerChannels.test.tsx (14)

- **the customer channel categories** (4)
  - are the specification's, in its order, each with its channels and its journey stages
  - offers each category's channels, then Other, which lets the name be typed
  - offers a channel only its category's journey stages
  - loses nothing saved before: a channel named outside the list keeps its name, and a stage its category does not take is kept, marked as not usual
- **the channel help** (2)
  - explains a channel's own category alone, and every category for one not chosen yet
  - explains a category's channels and its Other, the chosen one first, and nothing for a category of one's own
- **the examples, on the new categories** (3)
  - lumen-and-loom-studio.json loads with every channel, stage and action kept
  - quillfield-automation-llc.json loads with every channel, stage and action kept
  - draws a stage its category does not usually take with a quiet note, and a usual one without
- **a Segment's shared channel actions, in the table** (4)
  - offers the Segment's other actions as a line is typed, shares the one chosen, and takes a line out of one row only
  - leaves a typed number as typed: an action is shared by its words, not by a number (the plan, C4)
  - lets an empty line go when focus leaves it, and keeps the one line of an empty row
  - keeps the one empty line of a row with no action, whatever focus does
- **action markers in the Customer Channel table** (1)
  - draws an action cell as its number on the first line, its words and its x: no shared or cost tag, no line at its edge, no page number (owner, 2026-12-19 11:47 UTC+2)

#### EngagementCard.test.tsx (1)

- **EngagementBox** (1)
  - folds a box under its title band: the label arrow before the title, the bands shown once unfolded

### src/components/interview/editors/foundation/

#### segmentColumns.test.ts (3)

- **The Segment Description's columns (O1)** (3)
  - a people Segment reads in its order
  - a business Segment reads in its order
  - lengths that a pick would balance better still keep the order

### src/framework/engine/

#### ActionOrder.test.ts (5)

- **the total action order number** (2)
  - numbers DISTINCT actions in the table's walk (channel, stage, line), 1..N with no gaps
  - every placement of a shared action shows the same number
- **the colour a mark takes** (3)
  - six solid hues, then the same hues in stripes, then in a cross-hatch, then round again
  - the classes: the hue, and the pattern past six
  - resources take places in order, with no limit

#### channelNamesMatch.test.ts (3)

- **a channel is named the same on every card** (3)
  - the Profile's events (C4) and the Competitor's In Person list are the In Person channel cards' names
  - the Offering's named ways of sending are the delivery channel cards' names
  - K5's first group holds the channels the answers make, never a faded suggestion

#### countedOfferings.test.ts (17)

- **an Offering switched off with its eye** (17)
  - Lumen & Loom: offering-nvfuu2km is read as switched off and left out of the Foundation every other page reads
  - Lumen & Loom: offering-nvfuu2km is nowhere in the other pages' answers as read, and every one comes back whole on save
  - Lumen & Loom: offering-nvfuu2km survives Infrastructure & Capability's clean-up of gone Offerings (the save guard)
  - Lumen & Loom: offering-8e935f0e is read as switched off and left out of the Foundation every other page reads
  - Lumen & Loom: offering-8e935f0e is nowhere in the other pages' answers as read, and every one comes back whole on save
  - Lumen & Loom: offering-8e935f0e survives Infrastructure & Capability's clean-up of gone Offerings (the save guard)
  - Quillfield: offering-a4k9r2td is read as switched off and left out of the Foundation every other page reads
  - Quillfield: offering-a4k9r2td is nowhere in the other pages' answers as read, and every one comes back whole on save
  - Quillfield: offering-a4k9r2td survives Infrastructure & Capability's clean-up of gone Offerings (the save guard)
  - Quillfield: offering-b7w3m5qx is read as switched off and left out of the Foundation every other page reads
  - Quillfield: offering-b7w3m5qx is nowhere in the other pages' answers as read, and every one comes back whole on save
  - Quillfield: offering-b7w3m5qx survives Infrastructure & Capability's clean-up of gone Offerings (the save guard)
  - Quillfield: offering-c2p8j6nv is read as switched off and left out of the Foundation every other page reads
  - Quillfield: offering-c2p8j6nv is nowhere in the other pages' answers as read, and every one comes back whole on save
  - Quillfield: offering-c2p8j6nv survives Infrastructure & Capability's clean-up of gone Offerings (the save guard)
  - keeps an edit made on the page and puts back only what the page never saw
  - changes nothing while no Offering is switched off, and a card serving every Offering stays

#### FoundationShaping.test.ts (15)

- **the words follow who the question is about** (3)
  - asks a Proxy or Dual Segment's market size in buyers, as the rest of the buyer's boxes
  - asks a Proxy Segment's Offering how the end user gets it and has it, and how the buyer buys and pays; a Dual or Direct one as written
  - names the end user by the relationship, else the end user
- **a Dual-Intent buyer uses it too** (1)
  - starts the buyer's role in buying with Uses it, Places the order and Makes the final decision
- **a minor end user of a Proxy buyer is asked what fits a minor** (2)
  - offers no adult goals (E1) nor the cost (E2), and keeps a saved one shown
  - asks a baby or child how they want to be seen with friends and in style only, a teenager all but a legacy
- **orders by earlier answers (never a lock)** (3)
  - puts the buyer's household of the relationship first (A7)
  - puts the worries the values ticked in B1 point to first, the highest rated first (B1 → E3)
  - orders how they decide to buy by what makes them go shopping (Box 4, 5 → 6)
- **starts from earlier answers (a saved answer wins)** (6)
  - starts how they get it from the Type and one sale, the clearest way only (O29)
  - keeps how long until they have it where the card can work it out (O15)
  - starts how often they buy from one sale (O25 → O28), and when they pay from it (O25 → O30)
  - shows no answer to what comes with it (O17): the question retired on 2026-12-17
  - starts the help before buying from how they compare options, only where nothing else starts it (D1 → D2)
  - starts who decides to buy from the kind and size of organisation (Box 3, 1 and 2 → Box 4, 9)

#### FunctionalNeeds.test.ts (5)

- **the Offering ticks the Profiles' functional items by id (owner, 2026-11-07)** (5)
  - gives every saved item an id made from its words and place, the same on every read
  - reads a tick saved as words as the item's id, and keeps a tick that matches nothing
  - pools the same words on two Profiles as one item with both ids
  - keeps a tick when the item's words are edited, and matches the Profile by id
  - keeps each line's id through an edit, a new line, a split and a removal

#### JourneySuggestions.test.ts (40)

- **the channels the Foundation suggests, stage by stage** (6)
  - Quillfield's NYC Service Firms: every stage from its Page 1 answers
  - Lumen & Loom's London Homemakers: social media and events from the Profiles; card and wallet from how they pay
  - where they reach you for help and how you keep in touch, once for the Segment, at Support & Follow Up (owner, 2026-12-17)
  - a Segment in one city meets its customers in person first
  - Buy Now, Pay Later at the payment link, media and reviews at the review sites, a marketplace shopper at the Marketplace (owner, 2026-11-13 16:50; I13)
  - a suggestion is met once the channel exists: the same subchannel, or any channel of a category suggested alone
- **the Demand rows the Foundation proposes** (2)
  - one row for each Discover channel serving the Offering that no source of it names yet, by the channel's category
  - Contracts or tenders where the buyer decides by a formal tender, once
- **the relationship types the answers create (owner, 2026-11-13 00:29 and 00:31)** (3)
  - every type the answers point to, each once, with its source: where they reach you for help, the help wanted before, the Profiles' communities
  - a buyer who decides by formal tender, or a government buyer of a business Segment, creates Dedicated Support
  - an Offering's types: the answers' less those removed, then those added; never none
- **every Offering's relationships, the one list the page and the documents read (owner, 2026-11-13)** (1)
  - each Offering of the Segment, in its order, with the types the page shows and their saved details; an Offering with nothing saved has its types too
- **the subchannels the answers make (owner, 2026-11-13 13:56)** (4)
  - a platform the Profiles name is made, at its stage, serving every Offering; a generic suggestion only where the category has no channel at that stage
  - a platform, community or event written in under Other is made too, by its name (owner, 2026-11-15 16:08)
  - a channel the Profiles tick in a group no competitor's K5 holds comes first; with no K5 answered the order stays (B10)
  - a removed one stays removed; added again it is back; an untouched one goes with its answer
- **the Goals a stage starts with (owner, 2026-11-14 11:15)** (1)
  - Get before the sale, Keep at Delivery, Keep and Grow at Support where its customers buy out of habit
- **the marketplaces and shops a Segment names (owner, 2026-11-15 16:26)** (1)
  - each becomes its subchannel at Purchase: a marketplace by name, Other by the name written, a shop as its own or Retail & Wholesale
- **the delivery channels the Offering names (O20 to O22; owner, 2026-11-15 16:26)** (1)
  - each tick its delivery subchannel, Other by the name written; a session suggests the booking page
- **Other as a list (owner, 2026-11-15 16:43: "Other could be more than 1 channel!")** (1)
  - two names give two channels; a row removed takes its untouched channel away; an old text is read once by its commas
- **discovery and trial options** (3)
  - adverts by where they are seen, flyers and post: each named at Discover
  - free samples, tasters or trials: one way per Offering's form, a Demo with none
  - D1 offers every way to try it whatever the Offerings, each its channel at Evaluation; the old demo becomes A demo (owner, 2026-12-26 22:47 UTC+2)
- **relationship types and Customer Sources from the answers** (3)
  - where they reach you for help makes the types: a help centre Self-Service, the community Community, every direct way Personal Assistance (2026-12-17)
  - an Other relationship type is named; its label is its name
  - the new categories bring prospects; every channel feeds the one first source; a removed source stays removed; a saved one takes its kind's channels
- **one source of a kind** (1)
  - a saved source of a kind takes the kind's channels, its figures kept; two saved of a kind stay apart and none is made
- **1.12: O10 says where an in-person Offering is given** (1)
  - makes Customer Location only at the customer's place, Studio / Shop otherwise, and a Workshop / Class for a class (I3, 2026-12-19)
- **B3: a channel the answers make serves the Offerings whose answers made it** (1)
  - serves the Offerings received that way, and every Offering where the Segment's own answer made it
- **3.2: Visitors from where they buy** (1)
  - makes a Visitors row from a Purchase channel of a marketplace, a shop or an online store
- **sources by route to a sale** (7)
  - the route: where people come, by enquiry, by tender
  - bought where people come: one Visitors source, social and referral channels feed it, no Sales funnel or Referrals made
  - bought by enquiry: a Sales funnel, and Referrals of its own
  - never a second first source: a held one takes the new channels, whatever its kind
  - a made source no longer made goes while untouched; one with a figure stays
  - Repeat customers where they buy out of habit
  - Repeat customers list the Support & Follow Up channels that serve the Offering, a referral one left out, and a saved one takes them
- **Recommended by customers** (2)
  - made where customers tell friends and family, or buy on a recommendation; its channels the referral channels at Support & Follow Up
  - none beside a Referrals source, which counts the people introduced; a referral channel at Discover and Support & Follow Up is listed
- **both examples hold their sources as the rules make them** (1)
  - no made source is added or taken away, every channel that serves an Offering already brings its customers

#### longLists.test.ts (6)

- **the Segment's long lists** (1)
  - offers every marketplace that sells in the country (owner, 2026-12-26 22:47 UTC+2: the Offering never shapes the Segment), Other always
- **the Profile's social media (C2)** (1)
  - puts LinkedIn first for a business Segment, TikTok and Instagram for customers under 25
- **the Offering's How do they get it? (O29), O20 and O15 (the Offering cards plan, 2026-12-22)** (3)
  - offers O29 by the Type and, for a Service, by what one sale is; a saved way outside the Type waits unseen
  - orders O20 by the Segment's reach, the post and couriers first for a rural area; several countries keeps O15 at One to four weeks
  - notes customers far away for an Offering given only in person or picked up
- **K5, the competitor's channels** (1)
  - gains Advertising, Print & mail and Samples & trials, and puts the customers' own groups first

#### OfferingChannels.test.ts (9)

- **C1: the app stores** (3)
  - two Marketplace subchannels, each with a fee row
  - the Segment offers both stores whatever its Offerings (owner, 2026-12-26 22:47 UTC+2: the Offering never shapes the Segment), the household income orders the two
  - the Competitors' Marketplace list is the Segment's, a saved one kept; Not On The High Street moves; an app store starts the App store row
- **C2: where they download it names the Delivery channel** (3)
  - T1, a Wellington habit-tracker app: the app store the income points to, the other offered faded
  - T3, Calgary presets on Etsy and her own store: both gain Delivery, no unnamed File Delivery
  - T5, Columbus Notion templates on Gumroad; a marketplace not named waits for the founder
- **C3: the maker or supplier sends it** (1)
  - T2, Limerick print-on-demand totes: no channel, as the maker makes, packs and sends it (owner, 2026-12-23 01:16 UTC+2)
- **C4 and C5: the free trial** (2)
  - T4, a Perth meal-planning web app after a 14-day trial: Free Trial at Discover and Evaluation, the funnel's Tried it step
  - an app store subscription offers a free trial; a one-off app is kept at Before they get it

#### offeringRemoval.test.ts (4)

- **removing an Offering** (4)
  - says which Offerings an answer no longer holds
  - unticks it on Offering's Capability's resources, activities, partners and suppliers, with its share
  - unticks it on a Customer Engagement channel, keeping what is keyed by Offering
  - leaves an answer that holds none of them as it is

#### RelationshipFit.test.ts (10)

- **which buyer and user relationships fit the buyer's category** (7)
  - knows every relationship of the first version, each fitting at least one category
  - agrees with the owner's table of the usual intent: a proxy relationship is never hidden from a Proxy Buyer, a dual one never from a Dual-Intent Buyer
  - reads the category of a model, and offers everything where there is no Proxy or Dual-Intent category
  - gives a parent or legal guardian a minor or a young adult as the user, never an adult or a senior
  - reads the owner's matrix of the buyer's life stage and the relationship for the user's life stage
  - does not offer the parent to a buyer who cares for an adult or a senior
  - puts first the differentiations the buyer's category usually pairs with, and takes none away
- **the user's life stage when only one fits** (2)
  - is set for a parent of a Students / Young Adults buyer's dependent: Minors
  - is left alone when several stages fit, one is chosen, or it is not a consumer Proxy or Dual-Intent buyer
- **2.14: a relationship type's drafts** (1)
  - drafts a Purpose from the type and the Segment's Support & Communication, and an Approach from a stage's channels

#### reviewSites.test.ts (3)

- **the review sites the Online Reviews card lists** (3)
  - puts Google first, always, and says it lists only a business that meets its customers in person
  - adds the competitors' sites only where they fit the founder's Offerings and channels, to avoid mistakes
  - follows the names written under the competitors' Other, once each

### src/framework/engine/businessFoundation/

#### competitorTypes.test.ts (2)

- **the competitor types' explanations** (2)
  - say what each type is, with no contrast words
  - part a direct competitor from an indirect one by the kind of offering

#### packItems.test.ts (3)

- **a pack's items** (3)
  - reads a pack saved with one item and its number as its first row
  - keeps every row, different items in different amounts, a row being typed too
  - has no rows where nothing was typed

### src/framework/engine/channels/

#### bookkeeping.test.ts (5)

- **the Bookkeeping card's "i"** (5)
  - reads Lumen & Loom's answers: a GB company registered for VAT, selling by card and on two marketplaces, with a payroll
  - reads Quillfield's answers: a US sole proprietor who invoices
  - names the threshold month while not registered, and the check in the work
  - follows the country and the legal form
  - names no bookkeeper for a business that keeps books for others, and banks the cash

#### ChannelActions.test.ts (5)

- **a Segment's shared channel actions** (5)
  - an answer saved before becomes one action per line, identical words kept apart
  - a new line makes an action; typing edits it
  - an action chosen in another row is the same action, and editing it edits it everywhere
  - taking it out of a row keeps it in the others; out of the last, it is gone -- and undo brings it all back
  - the Lumen example shares its one repeated action between the studio and the fair

#### channelActivities.test.ts (13)

- **the card each subchannel stands under** (2)
  - follows the subchannel, then its category
  - names the subchannels once each, the last after "and"
- **the cards the channels make** (7)
  - makes one card for all its subchannels, in its place, with what the app knows
  - changes nothing when nothing is to change
  - does not make again a card the founder deleted
  - follows the subchannels while untouched, and goes with the last of them
  - keeps a card the founder edited when its last subchannel goes, and its Description as they wrote it; its Offerings follow the channels
  - files the studio or shop in Infrastructure when it serves every Offering, else with the Offerings it serves
  - lets the founder's own card of the same category stand in its place
- **the Bookkeeping card every business keeps (the bookkeeping proposal B1)** (4)
  - is made with the Opening Date, with no subchannel at all
  - waits for the Opening Date when no Direct Payment subchannel stands
  - stands for a marketplace's payouts too, naming it in its Description
  - stays when its last subchannel goes, and stays gone once deleted

#### ChannelResources.test.ts (9)

- **a channel's resources** (6)
  - a fee card is linked to one more channel, and taken off it, the card staying ("+ Link a channel")
  - a channel is never without Offerings: new ones carry all, saved ones with none read as all
  - serves another channel through a shared action: listed there, and in its summary marked shared
  - is linked to an action of ANOTHER channel of the Segment's table: it shows in that channel, reaches it, and the action lists it
  - cost links saved before become resources on their channel, on the same card; a category's on its first channel
  - the forecast counts each resource once, whatever channels it serves
- **the examples' channel resources** (2)
  - lumen: 5 to 14 resources on its own cards, one serving a second channel, none a work tool, listed in the export
  - quillfield: 5 to 14 resources on its own cards, one serving a second channel, none a work tool, listed in the export
- **a customer source's channels' running cost a month** (1)
  - Lumen's throws Visitors: each card once, a month, one-time and per-sale costs left out

#### ChannelResourceTable.test.ts (11)

- **the channel resources table, derived** (11)
  - one row per distinct card of the Segment, in the channel table's order; none for a missing card or another Segment's link
  - the cost reads price x quantity and how often, or says why it has none
  - Fixed or Variable by frequency, as the Financial Foundation reads it; none without a counted cost
  - home channel, the others its actions reach, its stages in journey order, its actions by total number
  - a resource linked to an action of another channel keeps its home, lists that channel under it, and numbers the action by the whole table
  - Offerings: only the names the card holds -- never All Offerings; none for a card with none linked or without the field
  - an Infrastructure card (no Offerings field) has no Offerings, whatever Offerings the Segment has
  - the summary adds up the rows: annual / 12 into the month, per-order apart, one-time apart
  - a share of revenue reads as a percentage, every other variable cost as an amount
  - with no channels there are no rows and no summary
  - Lumen & Loom's first Segment: every linked card once

#### ChannelTableColumns.test.ts (5)

- **the Customer Channel table's fitted columns** (4)
  - the Journey Stage picker is made for the longest stage, the Channel one for the longest preset name
  - a column is its picker (widest option and chrome, rounded up), what stands beside it and the cell padding at both sides
  - Offerings and Action share the rest of the table whole pixel by whole pixel, Action the larger part
  - the widest of some widths, and Action takes the larger share of what is left
- **the Journey Stage column keeps its add button on one line** (1)
  - it is never narrower than the button (with the slack) and the cell padding at both sides

### src/framework/engine/choices/

#### CompetitorDropdowns.test.ts (19)

- **What do they offer? orders their lists, never hides (Questions 14, K5)** (3)
  - reads K1 as the kind of main offer
  - puts the Website, Retail & Wholesale and Samples & Trials that fit first, and keeps every option
  - leaves a list in its own order while nothing speaks for it
- **the customers' own answers order the rest (Questions 14, K5)** (3)
  - Advertising follows the adverts they see; Print & Mail and Referral & Affiliates where they discover and how they share
  - Phone & Messaging puts the phone call first where a Profile compares options by one
  - never reads the founder's own answers: Email stays in its order whatever How do you keep in touch? says
- **Marketplace: the main offer's groups first; an indirect competitor follows only the customers** (1)
  - orders the groups by the main offer
- **What do they charge? Per follows what they offer, every unit kept (Questions 14, K15)** (4)
  - puts a service's participant and its words, pages and images among its first units
  - puts a physical product's measures next, in the country's units as an Offering's amount (O25)
  - puts Client among a digital product's first units, for a subscription per account
  - keeps every unit for every offer
- **five scenarios** (5)
  - 1. Bristol refill cleaning products (B2C) against a supermarket's eco range: the stockists and a free sample first, billboards as their customers see them
  - 2. Denver dog-training app (B2C) against a local trainer (indirect, a service): the Booking Page and a taster first, Rover among its marketplaces
  - 3. Perth mobile bike repair (B2C) against a bike shop: a concession first, every shop kept
  - 4. Ottawa translation for small firms (B2B) against translation software: the reseller and a free trial first
  - 5. Limerick craft spirits for bars (B2B) against another distillery: wholesale and a free sample first, trade magazines as newspapers and magazines
- **Lumen & Loom: Wallace Sowerby, an indirect competitor** (3)
  - as a physical product, puts the product marketplaces first and the class bookings last
  - as a digital product, is offered the download marketplaces your codes would not bring, first
  - keeps the Segment's own list for a direct competitor

#### CompetitorKinds.test.ts (21)

- **K17 and K18 ask the Offering's own lists (Questions 14, K17 and K18)** (4)
  - asks the kinds of what they offer, and Which? for a product only
  - words a service's kind by what customers have at the end, and a substitute's as an alternative
  - clears K17 and K18 when K1 changes to a Type they do not fit
  - prints the kind in the plan's What they offer row
- **an indirect competitor or a substitute is matched by its needs, never by its Type (Questions 20, 12)** (3)
  - keeps an indirect competitor of another Type with the Offering whose needs it meets
  - still drops a direct competitor of another Type
  - puts a direct competitor with the Offering of its kind, before the needs it shares
- **Per: the kind's units first, the US units in the US only (Questions 14, K15)** (3)
  - offers Pound, Yard, Square Foot and Gallon only in the US
  - keeps every unit where no country is given, so a saved one stays readable
  - puts the kind's own units first
- **Marketplace: the kind's groups first (Questions 14, K5)** (1)
  - orders the groups by K17, before the main offer's
- **five scenarios** (5)
  - 1. Glasgow knitted baby blankets (B2C) against a wool shop's knitting kits (substitute): per metre first, every unit in the country's own measures
  - 2. Austin Figma UI kits (B2C designers) against another kit seller (direct): per product, the US units offered, downloads first
  - 3. Brisbane mobile dog grooming (B2C) against a grooming salon (direct, an experience): per session, classes and services first
  - 4. Hamilton NZ payroll app (B2B) against a bookkeeper (indirect, advice): kept by the needs it meets, though a service
  - 5. Calgary Spanish lessons (B2C) against a language app (substitute, software) and a language school (direct, a skill): per participant for the school
- **Lumen & Loom** (5)
  - matches the hand weaver with the Throws and the weaving studio with the Workshops
  - puts the kinds your activity code names first for a direct competitor, every kind kept
  - puts the kind and which of your Offerings first for an indirect competitor and a substitute too (owner, 2026-12-31)
  - puts your Offerings' Types first in What do they offer? for a direct competitor only
  - puts your Segment's own reach first in Where do they sell?, every place kept

#### CompetitorPlan.test.ts (9)

- **the Competitor card plan** (5)
  - 1: what they offer rules out review platforms: no app store for a physical product; no food delivery, table booking or stays for a digital product
  - 1: no app store among a physical product's marketplaces, a chosen one kept
  - 2: Marketplace is the first review row where the Segment buys on a marketplace
  - 3: the social media the Profiles tick come first, the most ticked first, and none is lost
  - 4: the price units that fit what they offer come first, every unit kept
- **the one tailoring rule on the Competitor card (Questions 2, 3.1)** (1)
  - every question that puts options first says so in its "i", in the group drawn from previous parts
- **questions, options & limits per type (the plan of 2027-01-01, P1 to P4)** (3)
  - P1 and P2: a direct competitor takes its Type, kind and which from the Offering it names, and the only Offering is chosen for it
  - P3: an indirect competitor or a substitute is not offered the Offering's own kind at its finest level
  - P4: a competitor that names an Offering is counted with that Offering alone on Financials

#### CompetitorQuestions.test.ts (25)

- **what each type of competitor is asked (Questions 14)** (4)
  - asks a rival business everything, a substitute no size or reach, the others the ratings only
  - words each question for its type
  - removes, on the next choice, the answers of the questions a new type does not ask
  - keeps a platform's rating only while it is ticked, and nothing outside 1 to 5
- **the review platforms in the order of the App User's industry and country (L18)** (2)
  - reads the industry from the first activity's code, through the crosswalk L7
  - puts Google and Facebook first, then the industry's, then the country's; the rest after them
- **K10: the openings, from the card's own answers** (4)
  - scores the values (5 − rating) × weight and words each by its rating
  - breaks a tie by how many of the Segment's competitors rate the value low
  - reads the stages, the reviews, the growth and the changes
  - words the status quo's and the internal solution's openings for what they are
- **Customer Acquisition and Other (owner, 2026-11-04)** (9)
  - keeps a channel's sub-channels while it is ticked, and opens where the customers are and the competitor is not
  - keeps an Other row while Other is ticked; a name that means a listed item becomes it, its rating kept
  - keeps K6's Other as a numbered list: a rating moves with its line, an emptied or removed line loses it, a finished line that means a platform becomes it
  - keeps K8 to the listed values: a value once written under Other is dropped
  - finds a value every Competitor is weak on and a Profile rates Essential, and puts its opening first
  - shows the first six openings, and any already ticked
  - reads the four SWOT boxes as two notes, the second box joined in as its own line
  - reads answers saved before K6 (attract) went under the new numbers
  - shows every value, the Segment's Profiles' B1 values first, the highest rated first
- **K3 held back while Planning** (1)
  - is not asked by the card while Planning (an empty stage too), is asked from Launching, and keeps its saved answer
- **K14's options say which competitors each start came from (owner, 2026-11-09)** (1)
  - names, in the competitors' order, those whose K10 ticks argue for each Differentiation
- **2.15: K6's rows from K5** (1)
  - ticks the Marketplace and Facebook rows where they reach customers there, while K6 is never answered
- **K5: every channel a competitor uses opens its list of subchannels** (1)
  - gives each of K5's channels a list, Online / live's the live tools
- **offeringCompetitors and marketPosition (Questions 20 s12)** (2)
  - keeps the competitors of the same kind that meet the Offering's needs, each with the Offering it is closest to
  - places the price by the Offering's strengths against the competitors' ratings

#### CompetitorTailoring.test.ts (20)

- **where they sell (K2) orders how they reach customers (K5), never hides (the competitor cards proposal, C5)** (5)
  - puts In Person and Print & Mail first for a competitor in a city or town
  - puts the online channels first for a competitor anywhere online
  - keeps today's order for any other area, or none
  - orders inside each group, so the Segment's own channels stay first with their headings
  - offers every channel whatever K2 says
- **a need they leave becomes an opening (K16 into K10, the competitor cards proposal, C6)** (6)
  - counts only the Profiles the competitor serves
  - adds nothing while K16 is unanswered, or where every need of the Profiles served is met
  - puts a need no other competitor answering K16 meets first
  - keeps a need another competitor meets after the value openings
  - gives the status quo and an internal solution none
  - joins the Business Plan's competitor table once ticked
- **the Type's "i" speaks to this business (the competitor cards proposal, C1)** (5)
  - names the activity code, what is sold and where for a direct competitor
  - names the Types the Offerings are not for an indirect competitor, and none where all three are sold or none is known
  - reads an internal solution as DIY for people and as staff or spreadsheets for businesses
  - calls the status quo the main competitor only in an open market
  - points to each of the six countries' official business counts, and to none elsewhere (C4)
- **the Competitors dialog names the Types worth a card (the competitor cards proposal, C2)** (4)
  - asks a B2C product Segment for a direct and an indirect competitor or a substitute only
  - adds the internal solution for a service, and both for business customers
  - asks for the status quo in an open market, and a direct competitor only if there are any at crowded 1
  - names nothing once every likely Type has a card

#### Marketplaces.test.ts (13)

- **the Segment's marketplaces (K1)** (12)
  - Kiln & Clay, Nottingham: goods and classes, gifts and Status & Premium first, Udemy hidden for want of Learning; Wolf & Badger and OnBuy wait for their fees
  - Pixel Fjord, Toronto: the games trade first, the app stores, Gumroad; no heading for one group
  - Tidy Ledger, Wellington: a business Segment keeps Fiverr and Upwork alone
  - Willow Chair, Cork: the hair and beauty booking sites
  - Northline Beats, Leeds: the fans see downloads and hired work; the agencies Fiverr and Upwork
  - Lumen & Loom and Quillfield, the app's examples
  - Rules 5 to 7 for product sellers: retail codes lose the makers' marketplaces, cost first, no TikTok Shop for Active Retirees
  - Rule 4: customers anywhere online hide the booking sites for local work; ClassBento and Eventbrite stay
  - a code that names no kind leaves every marketplace that sells in the country; a business Segment's MyTutor only for an institution
  - K1b: "On a marketplace" says its few words, "or app store" where one is kept, its examples in the "i" (owner, 2026-12-24 14:21 UTC+2), and is not offered where none fits
  - no new marketplace is offered before its fee is checked (the plan's 2.8): Wolf & Badger, OnBuy, Redbubble, Skillshare and Domestika wait
  - every marketplace has a fee row in each of the six countries, so none costs nothing unseen
- **Vimeo On Demand and Substack are not marketplaces (owner, 2026-12-23 20:35 and 2026-12-24 22:41 UTC+2)** (1)
  - are gone from the one list, the fee rows and the Marketplace subchannels

#### OfferingBooking.test.ts (4)

- **How do they book it?** (4)
  - is asked only of a Service sold by the session, the course or hours or days of work, given live online or in person
  - offers the ways that follow where the Segment buys, the marketplaces that take this end result, and the studio only at your place
  - keeps one way left, starts on the booking page, and names the buyer of a Proxy Segment
  - the five scenarios of the plan

#### OfferingNarrowing.test.ts (14)

- **narrowing the Offering card** (9)
  - N2: the end result by the codes' trade group, consultancy keeping a skill
  - N3 and N6: a Digital product's kind and Which? by the code
  - N4 and N8: an amount only for goods sold by measure, with their measures
  - N5: a Service's ways to pay by its one sale; a Digital pack of credits is paid before
  - N7: something to read, watch or listen to is a copy or access, and a seat for a business
  - N9: a Service project is bought once
  - N10: no locker for a business Segment of larger firms
  - N11: an app store only for software on a phone or tablet
  - keeps a saved option on the card as shown
- **the plan's five scenarios** (5)
  - Glasgow web developer, SIC 62012
  - Toronto wheel-throwing classes, NAICS 611610
  - Dublin podcast studio, NACE 59.20
  - Christchurch window cleaner, ANZSIC N731110
  - Leeds candle maker, SIC 32990

#### OfferingPayments.test.ts (8)

- **How do you take payments? on the Offering (Questions 16, O38)** (8)
  - leaves the Segment and stands before How do they pay? in Purchase & Delivery
  - is asked only where they buy from you yourself: online, in your own shop, at markets or directly, or nothing said yet
  - is not asked of a download only a marketplace or an app store hands over, which take the payment
  - offers invoicing to business customers only, no Cash where they buy online only, and no Buy Now, Pay Later for minors
  - starts from the Segment for the first Offering: Digital wallets online, Invoice or purchase order where a manager or procurement decides
  - starts each later Offering from the one before it, and keeps a chosen answer
  - offers On invoice terms in How do they pay? only where this Offering takes invoices
  - makes each way a Direct Payment channel for the Offerings that take it

#### OfferingQuestions.test.ts (40)

- **the Offering's questions (Questions 16; owner, 2026-11-07)** (4)
  - asks each Type its own questions, and O8 only when a Profile has worries (the Offering cards plan, 2026-12-22)
  - starts O4 from the differentiation, never over an answer
  - starts O4 from Performance & Innovation and Ecosystem & Integration through the nearest L1 options (Research 3, 5.2a; owner, 2026-11-08)
  - starts O4 from the buyer's outcome saved on Positioning before 2026-11-08 (O4 owns it now), through the crosswalk, after the differentiation's ticks (Research 3, 5.2a)
- **the Value Proposition's draft and open items (Questions 15)** (4)
  - writes the draft with the highest-rated goal and frustration, the form and the main benefit, and the clear opening
  - ends the draft with what the Offering stands out for: a value a Profile rates Essential that every Competitor is weak on (owner, 2026-11-09)
  - lists what is open: values, needs by id, worries
  - counts an unwanted benefit only from O4 ticks the user saved, not from its starting ticks (owner, 2026-11-08)
- **the Offering's boxes (the Offering cards plan, 2026-12-22)** (2)
  - asks what it is in Function, O8 then O4 in Customer Benefit, what one sale is and who makes it in Content & Scope, and how they buy, get it and pay in Purchase & Delivery
  - keeps the retired codes out of today's questions: codes are never reused
- **what one sale is (O25) and the follow-ups it opens** (4)
  - offers each Type its own sales
  - asks by what for an amount, who makes it for one made by another, and how often for a subscription
  - tells a class from any other service: a skill taught by the session or the course
  - names the Organisation's country in made outside, and the end user in how they get it on a Proxy Segment
- **an answer the card works out is kept, not shown (owner, 2026-12-21 22:48 UTC+2)** (4)
  - keeps how often and when they pay for a retainer and a share, and access used online
  - keeps the money at the order and one sale at a time on a marketplace that sells once
  - offers invoice terms only where you take invoices (O38)
  - does not ask how you send the files where every marketplace hands them over
- **the activity codes start the answers (the plan, sections 6 and 14)** (2)
  - starts making from a maker's code and reselling from a shop's
  - starts a Digital product's kind and Which? from a publisher's code, and a Service's end result from a design code
- **the "i" names the Organisation country's law** (1)
  - names the UK's subscription rules for people, and the standing order between businesses
- **answers saved before are read as today's (offeringTypeRead)** (3)
  - reads a Physical product's terms, how they receive it and its range
  - reads a Digital product's licence and access
  - reads a Service's Classes & events tick, its terms and where it is given, then lets the old codes go
- **1.13: the Offering's orders** (1)
  - orders O4 and O8 by the Profiles' ratings, the rest in their own order
- **the Offering's words (kept from the review of 2026-11-08)** (2)
  - starts O4 from Personal Service & Relationship with Personalisation and Support
  - drafts the new goals in their phrases
- **a Physical product's kind, Which? and Is it made for children? (Questions 16, O31, O32 and O36)** (4)
  - lists ten kinds and each kind's Which?, and asks O36 only where the Which? leaves it open
  - starts the kind and Which? from the activity code, and O36 from the Segment's children
  - orders the later options by the Which?
  - gives each Which?'s safety kinds, the children's with O36, and soap in the US under the general rules
- **a Digital product's and a Service's order from the Segment (the plan, "Digital product and Service: the same check")** (3)
  - puts the kind, the software and the end the Profiles' goals weigh most first
  - puts Learning and Games, and A skill they learn, first for children; Software and Files, and Advice, Work and Task, for a business
  - keeps the activity code's first
- **a clear activity code narrows a Physical product (owner, 2026-12-22 14:23 UTC)** (6)
  - keeps the one kind and Which? a soft furnishings code names, and asks the next question
  - offers only the kinds the codes name, and every Which? where a code names the kind alone
  - leaves every option where a goods code names nothing: an online shop, other manufacturing
  - narrows only where the code holds those goods alone: a tent maker, a cleaning-products maker or a sink maker keeps every option
  - keeps the one Which? where a detailed code is clear: NZ blankets, UK household textiles, US curtains and linen
  - leaves both clothing Which? options a clothes shop sells, and every one a code naming the kind alone

#### OfferingWhat.test.ts (16)

- **What is it? (O37)** (4)
  - is asked only where the group changes a line in the country
  - offers For collectors in GB and Ireland only, and children's coats in the US for a product made for children
  - narrows to the groups a code names, and keeps one left alone
  - starts a toy's age group from the end user's age
- **the lines of each group** (2)
  - fixes the four wrong results of the whole Which?
  - says the new lines where their country has them
- **Is it made for children?, from who buys** (1)
  - keeps it where Positioning and the Segment say
- **B2C and B2B on every Offering card** (3)
  - orders a Physical product's options by the scale, the relationship and the industry
  - orders a Digital product's and a Service's
  - says the given licence, the work-only rule and the public body's 30 days
- **the purposes** (3)
  - order every Offering card after the activity code
  - come first from the activity code
  - leave Gifting out for B2B Direct Buyers at every scale, and keep it possible for Dual-Intent
- **the purposes the activity codes fit (owner, 2026-12-22 18:54 UTC)** (3)
  - Lumen's weaving and craft teaching fit eight purposes, Creation & Expression among them
  - Quillfield's systems design fits Productivity and not Everyday Needs
  - a shop, software or no code fits every purpose

#### ProfileCompare.test.ts (4)

- **the Offering never shapes the Profile** (3)
  - D1 shows every way to try it, the quote and the calls, whatever the Offerings say
  - free samples, tasters or trials put the four ways to try it first, unticked
  - the activity codes order the ways to try it by their kinds, and a quote first for a business buyer or work priced for each customer
- **the Offering never shapes the Segment** (1)
  - offers a video call for a business buyer or where they buy online, in person where they buy in a shop or at markets

#### ProfilePlan.test.ts (17)

- **the Profile plan: hides** (6)
  - P1: reads the Segment's settled answers, so Solopreneurs only sets the job level to Owner without asking it
  - P2: a Direct Segment of Minors gets a teenager's goals and ways of being seen, and keeps Cost
  - H1: sets every role and does not ask it for self-employed customers
  - H2: hides the kinds of work that cannot happen where the customers work
  - G4: hides seeing or trying it in person where the Segment buys and is reached only online
  - G5: a baby or child end user is not offered Attractive or Nostalgic
- **the Profile plan: orders** (8)
  - G1: Positioning's purposes put their goal first
  - G2: the Differentiation puts its values first in B1
  - G3: asks which events where the Segment discovers at events
  - G6: the customers' workplace puts its kinds of work first
  - S1 to S4: the Segment's trigger, discovery, industry and setting
  - W2 to W8: the card's own answers
  - orders never hide an option
  - W1: names the B2B feeling with one word, Satisfied
- **the Profile plan: the job questions stay asked** (1)
  - asks the job level of a business Profile that is not self-employed
- **the orders added on the owner's yes (2026-12-24 01:46 UTC+2)** (2)
  - orders the kinds of work by education before the workplace, Professional last for school or college, never hidden
  - orders how they compare options by where and how the Segment buys

#### ProfileQuestions.test.ts (44)

- **the Profile's questions follow the Segment** (15)
  - asks one job question: the kind of work of a working B2C customer, the job level of a B2B one
  - reads the options merged on 2026-11-17: the job levels and the genders
  - sets a self-employed customer's job level to Owner or senior leader without asking it
  - starts the role in buying from the job level, and keeps a role the user chose
  - reads a job saved before 2026-11-03: a B2B kind of work as a job level, Owner as Manager / director
  - asks who they live with of B2C adults only
  - asks who they live with on the payer's Profile of a Segment with an end user (a parent buying for a child)
  - asks gender only where the Segment's mix leans, and starts it from the mix
  - asks the purchase part only for a business, a user, or minors, and ticks all five for a sole practitioner
  - clears an exact age that falls outside the Segment's age group and keeps one inside it
  - removes the answer of a question no longer asked
  - asks a business Segment's Profile about events, without the consumer's Market / Pop-up (owner, 2026-11-08)
  - holds a limit, and keeps what is written under Other only while Other is ticked
  - starts the worry about price where the household income is Low, and the help from the comfort
  - asks the social media unless the Segment's online comfort is rated 1
- **a Profile is one person** (1)
  - writes the questions of a woman, of a man, or of a person
- **the Profiles proposed for a business Segment, by buying role** (3)
  - proposes one Profile with every role where one person decides
  - proposes a user and a decider for a team or a manager, and adds a checker or a buyer, never more than three
  - proposes nothing for people or before the question is answered, and not a Profile already added
- **Psychographics and Motivations ticked and rated (Questions 13, section 11)** (3)
  - holds the limits: what matters most up to five, goals, frustrations and worries up to three
  - keeps a tick's rating while it is ticked, and an existing tick starts unrated
  - prints each tick with its rating, the highest first, and an unrated tick after
- **the Emotional and Social needs ticked and rated (Questions 13, section 10)** (3)
  - asks a person's lists of a people Segment and a business buyer's of a business one
  - keeps three ticks and their ratings, and prints them with their ratings
  - **merged options (owner, 2026-11-06)** (1)
    - reads a merged frustration as the one kept, counted once, the higher rating kept
- **the needs the Value Proposition lists (owner, 2026-11-07)** (3)
  - lists each ticked need once, the strongest first, in its one word; ties keep the options' order
  - reads the business kind too, and a tick left unrated comes last
  - offers Proud among the feelings, with its meaning in the "i"
- **the functional jobs ticked above the Profile's own tasks (owner, 2026-11-07)** (1)
  - offers the five jobs of L17, up to three, rated Mild to Strong, each meaning within 160 characters
- **goals, frustrations and worries from the research (2026-11-08)** (5)
  - reads a saved Stay within the rules as Compliance, counted once, the higher rating kept
  - offers Enjoyment to a person's Profile only
  - renames Complexity to Hassle and Insecurity to Skills gap, keeping the saved ids
  - adds the worry Image, what others will think
  - does not ask how they compare options of a Segment that buys on impulse or when it urgently needs it; out of habit it asks, with no start
- **a Proxy or Dual-Intent Segment's Profile holds the buyer and the end user** (6)
  - splits the questions by who chooses and pays (the buyer) and who it is for (the end user), for Proxy and Dual-Intent alike
  - leaves a Direct Segment's Profile as it was: one person, every question in one part, no end user's own question
  - asks an adult end user's household, and follows the minors' rules: no household for a baby, a child or a teenager, no online comfort for a baby
  - keeps the buyer's saved answers as they were (no key changed) and reads the end user's own part beside them
  - starts the end user's part from the Segment's end-user answers: the outcome moved from the Segment (itself started from Positioning); a saved answer wins
  - prints both parts in the documents and the exports, and drafts the Value Proposition of the end user's goal and frustration
- **the Profile's devices question** (1)
  - stands first in Information & Shopping Habits, no longer in Social & Interest Hubs
- **a business Segment's end user** (1)
  - is offered Young adult to Mature only, and its Profile part holds the age to 18 to 64
- **the Profile's answers the Segment's education and end user shape (owner, 2026-11-17)** (1)
  - starts B1 at Safety for an end user in the early years; orders C4, C2 and A3 by education
- **1.3, 2.6 and 2.12: the Profile's starts from where the Segment discovers and what makes it shop** (1)
  - starts D1 from media and reviews, D3 from seasons; free samples tick nothing (the Offering never shapes the Profile: owner, 2026-12-26 22:47 UTC+2)

#### ProfileTailoring.test.ts (42)

- **Positioning's purposes put options first (P1 to P26)** (25)
  - e1 with ["everyday"] puts save-time-money first, every option still shown
  - e1 with ["health"] puts get-a-problem-fixed first, every option still shown
  - e1 with ["protection"] puts get-a-problem-fixed first, every option still shown
  - b1 with ["protection"] puts safety-and-low-risk first, every option still shown
  - b1 with ["compliance"] puts safety-and-low-risk first, every option still shown
  - b1 with ["everyday"] puts ease-and-convenience first, every option still shown
  - b1 with ["learning"] puts expert-knowledge first, every option still shown
  - b1 with ["social"] puts shared-values-or-identity first, every option still shown
  - emotional with ["health"] puts healthy-and-well first, every option still shown
  - emotional with ["gifting"] puts rewarded-treated first, every option still shown
  - emotional with ["protection"] puts calm-and-worry-free first, every option still shown
  - emotional with ["creation"] puts proud-of-what-they-own-or-made first, every option still shown
  - emotional with ["learning"] puts fulfilled-as-they-grow first, every option still shown
  - emotional with ["entertainment"] puts entertained first, every option still shown
  - social with ["gifting"] puts as-caring-for-others-or-the-planet first, every option still shown
  - social with ["social"] puts as-part-of-a-group-they-value first, every option still shown
  - e2 with ["productivity"] puts it-takes-too-long first, every option still shown
  - e2 with ["learning"] puts they-lack-the-know-how first, every option still shown
  - e3 with ["health"] puts risk-or-security first, every option still shown
  - e3 with ["gifting"] puts what-others-will-think first, every option still shown
  - c2 with ["growth"] puts linkedin first, every option still shown
  - c2 with ["creation"] puts pinterest first, every option still shown
  - c3 with ["social"] puts meetup first, every option still shown
  - c4 with ["learning"] puts workshop first, every option still shown
  - c4 with ["growth"] puts talk first, every option still shown
- **the card's own answers put options first (C1 to C14, C8 dropped)** (6)
  - C1, C2: the community of a platform she uses; C3: under 25, Discord and Reddit
  - C4: 65 or over, or a Segment of 65 or over, the tablet first
  - C5, C6: a market or fair puts seeing it in person first, a workshop a taster
  - C7: a household with children puts safety first; a single parent is not singled out (C8 dropped)
  - C9 to C14: what holds her back follows her role, how she compares, how she wants to be seen and what she needs
  - C11: saving time or money puts delays and cost first
- **the Segment puts options first (S1 to S7)** (8)
  - e2 with {"income":["2"]} puts it-costs-too-much first
  - e2 with {"comfort":["1"]} puts it-is-too-complicated first
  - e3 with {"comfort":["2"]} puts how-hard-it-is-to-use first
  - c4 with {"setting":["markets"]} puts market first
  - c3 with {"social":["1"]} puts discord first
  - emotional with {"trigger":["seasonal"]} puts rewarded-treated first
  - emotional with {"differentiation":["premium"]} puts delighted-by-how-it-looks first
  - the card's own answers come before the Segment's, the Segment's before Positioning's
- **the Segment's socialising, rated 1 to 5 (the plan, changes 9 and 10)** (2)
  - is a rating with five points
  - orders the discovery ways: online first for 1 or 2, in person first for 4 or 5, nothing for 3; nothing hidden
- every option the orders name is a real option of its question

#### SegmentQuestions.test.ts (54)

- **the Segment's questions** (25)
  - gives every question unique option ids and every industry a sector
  - asks a people buyer Boxes 1 and the B2C habits, and a business buyer Box 3 and the decision
  - skips the size of a self-employed organisation and asks one industry under its sector's heading, the sector its record
  - offers the age terms of the Positioning life stage, and drops education and income for minors
  - asks the kind of area from Planning, only for one place or one country
  - makes 'They don't typically share' exclude the other ways, and holds the limits
  - asks the user block only for a Proxy or Dual-Intent buyer, by relationship
  - settles the answers: what is no longer asked, or no longer offered, goes
  - does not show a question with one option left, and its answer is that option
  - starts the work situation from the age term, and leaves a chosen one alone
  - asks the non-working situation only when the person is not working
  - asks the working environment, schedule and income structure of someone who is working
  - takes out each start the old choice copied, once, so it follows again; one changed is kept
  - reads an older saved Where do your customers usually shop? as where they buy (I2, 2026-12-19)
  - reads an older saved work situation as working or not, and the situation
  - reads the options merged on 2026-11-17: four education levels, three ways of sharing
  - reads a saved answer: known questions and options only, one id for a radio
  - reads a degree saved before it became a rating as its point (Questions 12)
  - prints a rating with its point and, at an end, its word
  - **what the answers above settle (asked of no one, answered for them)** (6)
    - makes freelancers self-employed with no size, and shows them no question about who decides
    - takes the sizes of the scale chosen, and offers a public body only for Enterprise or Public Sector
    - keeps the size a choice for a public body of Enterprise or Public Sector, which can be small (owner, 2026-11-08)
    - makes a self-employed customer decide alone
    - makes a retiree not working and retired
    - asks the user's school stage, work and tool comfort only where the user's age calls for them
- **who the questions are about** (1)
  - a direct buyer's customers are customers; a proxy buyer's boxes say buyers, the user's box says users
- **what is changing, the path to purchase and where they discover (2026-11-08)** (3)
  - adds Environment & climate to what is changing
  - reads Straight away as On impulse, its id kept, and adds habit and urgent need
  - offers Sales calls or tenders to business customers only
- **Box 4's order** (1)
  - asks Finding & Choosing (comfort, socialising, what makes them shop, how they share, where they discover, how they decide), then Buying
- **the questions held back while Planning** (2)
  - does not ask where they work, how they are paid or how they share while Planning (an empty stage too), and asks them from Launching
  - keeps a saved answer through a stage change back and forth
- **the follow-ups of Where do your customers usually shop?** (2)
  - asks Which marketplaces on a marketplace; Which shops is each Offering's since 2026-12-24 (O40), so the Segment no longer asks it
  - keeps the marketplace written in under Other while Other is ticked, and reads it back as saved
- **an Other's list (owner, 2026-11-16 14:24)** (1)
  - shows one empty row to type in, keeps the rows as typed, and reads an old text once by its commas
- **where they discover: the traditional ways** (3)
  - puts the printed and in-person ways first for customers not at ease online, passing by for a city, the online ways for anywhere online; Other last
  - hides Seeing it in person / passing by for a Segment reached anywhere online, a saved tick kept (owner, 2026-12-23 23:12 UTC+2)
  - asks where they see adverts only where adverts are ticked; the answer goes with the tick
- **2.8: no payment service where they buy on a marketplace** (1)
  - asks no payment service any more: its fees are an expense card on the sales place (owner, 2026-12-14)
- **the Segment's Support & Communication** (7)
  - asks where they reach you for help, how fast you reply and how you keep in touch, in its own box, outside the Description
  - holds back the reply time while Planning, as O16 was; keeping in touch is asked from the start (I4, 2026-12-19)
  - always offers a phone, text or messaging apps, email and Other; the rest where the Segment's answers fit them
  - groups a call, a text and a messaging app, and live chat with the contact form; a saved one reads as its group (owner's pick, 2026-12-19 12:49 UTC+2)
  - orders the ways by the help the Profiles want before buying, hiding none (owner's pick, 2026-12-19 12:49 UTC+2)
  - gives each named social platform, community and marketplace its own tick, and prints it (owner's plan, 2026-12-17)
  - lets Only when they get in touch stand alone
- **the plan "Segment card & Business System unlock" (owner's go 2026-12-23 16:44 UTC+2)** (5)
  - F1: asks the school stage only where the End User's Life-Stage has Minors
  - F2: starts Who decides to buy at Formal procurement, and Invoice or purchase order, from the Large size Enterprise or Public Sector sets
  - Workers / Professionals is an age band: Are your customers working? keeps Yes and No (owner, 2026-12-23 19:03 UTC+2, T1 withdrawn)
  - Education: the first level reads Secondary school (owner, 2026-12-23 19:03 UTC+2)
  - M1: What makes your customers go shopping? no longer offers Seeing a friend or creator use it
- **a rating's "i"** (1)
  - names its points as ratings, never as numbered steps
- **where they buy, by the one tailoring rule (Questions 2, 3.1; owner, 2026-12-31)** (2)
  - hides In a shop and Markets, fairs & events for a Segment reached anywhere online, a saved tick kept
  - puts the shop, the markets and buying directly first for a city or customers not at ease online, online first for anywhere online

#### ShopPlan.test.ts (10)

- **the Segment's one shop option (Questions 12, Box 4, 7)** (1)
  - offers In a shop for people and From a shop or supplier for businesses, and no longer asks which shops
- **Which shops sell it? (Questions 16, O40)** (4)
  - is asked only of a business Segment that buys from a shop or supplier, once the Type is chosen
  - offers the businesses that sell it on, hiding a distributor where there is no stock, and keeps a saved tick
  - sells a product picked up from your shop there, with its Studio / Shop channel and payments (2026-12-27)
  - starts from the Offering before it, and unticked to none it stays none
- **what Which shops sell it? makes** (3)
  - makes each shop its channel for that Offering, a stockist a wholesale account for a business Segment
  - makes a wholesale account where the customers are shops that buy directly from you
  - asks How do you take payments? only for an Offering your own shop sells, where the Segment buys only in shops
- **five start-ups and Lumen & Loom (the review of 2026-12-27)** (2)
  - asks the people Segment no shop and the business Segment the businesses that sell it on
  - keeps Lumen & Loom's studio for both its Offerings: the throws picked up there, the workshops at your place

### src/pages/

#### segmentPage.test.tsx (3)

- **Foundation & Engagement** (3)
  - shows the first Segment as one chapter of its seven tiles, and draws the other hidden
  - opens on the same page from either section, as a note or link to Customer Engagement does
  - shows a hidden Segment when a jump reaches a part of it

## Business: Infrastructure & Capability: every test

What the business needs to deliver: activities and their hours, people, founders and staff, time off, resources, suppliers and their costs, demand against capacity, and the other Capabilities' pages.

### src/components/interview/editors/capability/

#### activities.test.tsx (12)

- **BusinessCapabilityEditor completed activities** (8)
  - files a completed activity under the grey Completed tile, out of its category's list
  - returns an activity to its category's active list when its End date moves on, and files one Ended on a past date under Completed
  - has no Completed tile while no activity is completed, in Infrastructure and in Offering's Capability
  - lists every completed activity, whichever category it belongs to, as card boxes of the one Completed tile (categories first, in order)
  - gives Offering's Capability a grey Completed tile of its own, like Infrastructure's, and takes the nested Completed box out of its Activities
  - files an Offering's Capability activity under its Completed tile when its End date has passed, and back under Activities when it moves on
  - FREEZES a completed activity (Infrastructure's and Offering's Capability's): every field is disabled but its End date, which unfreezes it
  - draws the grey of the finished ones from the completed tokens: ground, edge and text
- **an activity made with "Other…" under a card's Activity status** (2)
  - is the sole founder's, as Performer and Responsibility, and starts when the card does
  - is left for the person to assign where there are several founders
- **an Activity's Responsible** (2)
  - is not shown at all in an organisation with ONE founder, and he is still the responsible one
  - is unchanged with several founders (a Responsible dropdown)

#### ActivityPeriodAndResources.test.tsx (20)

- **the period of an activity** (3)
  - Pre-Operational runs from Plan Start to the day before the Opening Date; Operational and Sales from the Opening Date; Production and Marketing from Plan Start
  - says a start before the period, an end past it, and an end before the start
  - a linked resource that starts after the activity ends is found (the activity without an end counts as one day)
- **what an activity needs to be complete** (1)
  - a Start date (a Pre-Operational activity has no Type to give)
- **the Activity card** (6)
  - a performer card that holds several people gets a number box, never more than the card holds; one that holds one gets none
  - a founder is one person: no number box
  - the Resources tick opens a dropdown row per resource, with its link symbol and a + for another
  - says a resource that begins after the activity ends
  - a Per unit resource takes the units the activity uses, and the Cost is the price times them
  - a Pre-Operational activity has no Type field
- **an activity's Team** (2)
  - heads its choices Founders, Staff, Partners and Suppliers, the last three ending in a new card
  - makes a new card from the picker and puts it in the row; a Staff card's cost stands under the Team; each card lists the activity it works on
- **the cards on a Team link back** (1)
  - a founder's card lists the activities it works on, in its one Responsibilities list
- **the hours an activity takes, by person (the time budget, T1; Questions 19 s4.7)** (7)
  - asks each person of its Team for their hours beside their dropdown, for the card's period, and keeps them as typed
  - is a Routine at a Frequency, or a One-off from its Start date to its End date, its hours for that period (owner, 2026-12-18 09:18 UTC+2)
  - a Routine has no Completed tick: Ended On a date that has passed, it is Completed, its End date the one field it keeps (owner, 2026-12-28 12:01 UTC+2)
  - a Routine Starts with the Opening Date, the Plan Start or On a date (owner, 2026-12-18 10:27 UTC+2), and follows the Opening Date when it moves
  - a One-off has no Completed tick: it is Completed once its End date has passed (owner, 2026-12-18 10:37 UTC+2)
  - reads a card saved before as a one-off when it has an End date, else a monthly routine, so no figure moves
  - keeps only numbers when an activity is read

#### ActivityStatus.test.tsx (8)

- **the Activity status** (7)
  - lists the activities of the place with their category, then + Add
  - does not offer an activity that ended before the card starts (the chosen one stays)
  - with no activity the list holds only + Add
  - choosing one stores it on the card; the link symbol beside the name opens it; nothing is made
  - + Add makes an ordinary activity (the only founder's, starting with the card), chooses it and asks its name
  - changing the status makes nothing and takes nothing away
  - a card at Activity with no activity chosen is incomplete
- **an older answer's derived activities** (1)
  - the activity a card's status made is the one the card chooses now, and an ordinary activity

#### assetCards.test.tsx (5)

- **technical support** (4)
  - **services bundled into an asset** (3)
    - a Technical Support supplier named by the asset is linked to it; another group, or an unnamed one, is not
    - an asset that is not costing, or not a purchase, takes no service
    - the cost line of the service says the asset it goes into, and the asset is worth both
  - **the asset card** (1)
    - shows the value with its services
- **useful life** (1)
  - **Useful life is not asked on a card** (1)
    - an asset card has no Useful life field, whatever it costs: the years are set under the group on Global Settings

#### BoxesAndCards.test.tsx (42)

- **the boxes have no stroke: an inset light and an inset shade** (2)
  - takes the border out of a box altogether and gives it the light from the top left and the shade to the bottom right, per theme
  - keeps the hover and the focus: the glow beside the inset, and a ring by outline
- **the opened cards, their cells and the Back button have no stroke either** (2)
  - paints the border they keep (it holds the box model) in the light and the shade, side by side, so the inset shadow runs into it
  - keeps the tick boxes' own box and takes no stroke from a disabled (frozen) cell
- **the Delivery cards take the same edges, in one block that can be taken away (a Workspace is an ordinary resource card now)** (1)
  - keeps them out of the general rules and gives them the same tokens in a block of their own at the foot of the edges
- **a tile's title, with its line, stands one line higher** (1)
  - starts the list 12px under the underline: it comes up by the lift the title measured for its tile
- **the cards of the finished activities are grey** (2)
  - marks an opened completed activity and gives it the Completed tint
  - does not tint an active activity
- **a hugging picker is as wide as its longest option** (2)
  - leaves its placeholder out of the width when it is told to be tight
  - is used by the Frequency of a Resource and of a Partner
- **a Resource card's Status is a side-label row, like its Frequency** (2)
  - sets the label beside the dropdown in the one label column
  - gives a Workspace card (a resource card with the Workspace fields) the same side-label Status row
- **the Responsible tick row is one row at every width** (4)
  - sets the tick, its words and the dropdown on one grid row that the narrow-card rules do not stack
  - puts Qty, Price and Frequency on ONE row (the currency in the Price's label, Research 15): the Frequency over the side pickers' left edge and to the name cell's right edge, the Price between
  - lets the Frequency column give way to the room left, and puts a Per unit Frequency with its Unit under the row
  - lets the Frequency go under the row in a card too narrow for them (under 358px of content)
- **the box name above a floating card** (3)
  - is plain text centred above the card, outside it, and the card is under it
  - is also over a Workspace card, which floats under the name of the Resources tile whose list names it
  - leaves out the box's 'i' over a card opened from its own open dialog, whose header already says it (Interface 9 s3.7)
- **the box name above a card opened from a subcategory** (1)
  - leaves the subcategory's own note to the dialog's header, and no note after the name of a card opened from it
- **the page behind a floating card is only dimmed** (1)
  - is a flat scrim: no blur, no lift of brightness, no inset light or shade on the page
- **the fold arrows of a founder's card do not move when toggled, and neither they nor the title arrows react to the pointer** (1)
  - has no ground, ring or bolder glyph under the pointer on a founder's arrows, and none on the title arrows
- **the + box** (2)
  - is two bars drawn from the middle of the box: no glyph to sit off-centre
  - swaps its two colours: the ground, a 2px stroke and the darker tone at rest; the tone filled, no stroke, the ground for the + under the pointer
- **the 'i' of a coloured card** (1)
  - is the ground of its surface with a 1.5px stroke and its letter in the darker tint; under the pointer they swap and the stroke goes
- **the Activity card's rows** (2)
  - sets the Team label beside its dropdown, the person's hours after it, then the + box in the x's own column; no Completed tick (owner, 2026-12-28)
  - adds a performer's row with the +, repeating the dropdown and the x's column with an x; the + stays on the first row
- **a finished activity is frozen** (1)
  - puts every field in a disabled fieldset and leaves its End date outside it, the one thing that can still change
- **the cards of a resource group** (1)
  - have no fold arrow: a resource, an activity, a partner or a provider card is only ever open
- **the text and number cells are recessed** (1)
  - has one token for the recess (the inset the other way round), used by the text and number inputs and textareas, not by a picker
- **page 3's rules are scoped to page 3 (the Financial pages carry .business-capability too)** (2)
  - scopes every rule of the page-3 edges that names .business-capability to page 3's own root or its overlays
  - scopes the page's two-cards layout in conversation.css to .answer-columns (a Financial page's cards were once shrunk to 25px by it)
- **the round of small controls: the x, the Back button, the lift, the ring, the numbers, the help, the titles, the lists** (7)
  - gives the x the '+' box's swap of two colours: the card's ground, a 2px red stroke and X; filled red and the X in the ground under the pointer and the focus
  - multiplies the page-3 glows by one token, --hover-lift (1.2)
  - rings a focused cell one way in every mode: the primary edge and a 3px ring at the one strength, --focus-ring-mix (cell-focus.css; 70% since 2026-11-07)
  - right-aligns the numbers of page 3 and leaves the text inputs
  - opens a section's guidance in its title's 'i', not a drop-down of its own (owner, 2026-12-03)
  - gives titles and captions their own inks, softer than the theme's extremes
  - draws a Workspace card's Deposit currency as plain text where the Price row's letters are (the currency picker's inner left padding)
- **the page-3 edges reach only the cards, their cells and the Back buttons** (1)
  - leaves the x (the app's one remove button), the ticks, the 'i', the '+' and the arrows their own look: no rule of the edges names them
- **the fold arrows and the title arrows are wired, and filled under the pointer** (1)
  - draws the triangle as a mask: an outline at rest (stroke 1.5), filled on hover and keyboard focus, at the same size
- **the opened card's columns: everything under the head starts and ends at the name cell** (1)
  - lays a Resource / Activity / Partner / Provider card out on three columns (the marker, the content, the x) with the head on a subgrid

#### BusinessCapabilityEditor.test.tsx (19)

- **BusinessCapabilityEditor lists of cards as boxes** (7)
  - adds a Resource with the add box, which opens it at once; the earlier ones stay closed boxes
  - keeps structural sections open by default
  - counts only active activities in a category, the finished one being filed under Completed
  - puts an activity's one small line (its description, else who is responsible) under its name in its box
  - names a partner kind in the dialog's header, its cards boxes with no Expand all
  - carries only the heading on an activity category's title row (no Expand all)
  - shows the cards as closed boxes again on reload: nothing is open
- **BusinessCapabilityEditor legacy numbers** (4)
  - reads a delivery's hours as the engine does
  - reads a resource's price as the engine does for its total
  - reads a chosen provider's price as the engine does
  - asks a resource's Quantity at Costs only, after the Status, and keeps it hidden otherwise
- **BusinessCapabilityEditor Frequency and Responsibility side labels** (2)
  - sets the label beside its dropdown: Status on a Resource (its Warranty a side row too, as its End date), Responsible on a partner (whose Frequency, like a Resource's, keeps its label above, in the cost row)
  - gives the two labels one shared column (--side-label-short) and the gap --side-label-gap, label and dropdown on one centre line
- **BusinessCapabilityEditor Offering's Capability resources as boxes** (2)
  - lays the Resource cards out as closed square boxes, numbered in order, each opening its card
  - draws a Resource tile with its name cut after three lines and, under it, only its dates and its cost
- **BusinessCapabilityEditor starts from Page 1 (phase 5f, 2026-11-09)** (3)
  - shows Delivered as O3's record, starts Calendar Time from O15, and asks what can hold up delivery (DV12) in place of Constraints
  - starts Every month for a retainer, and saves the start with the first thing written
  - keeps the page's own Delivery over the starts, a Calendar Time saved in weeks read as its days
- **BusinessCapabilityEditor without a physical item (Questions 2, 11.7; phase 5f)** (1)
  - shows Vehicles and Materials & Inventory in the Offering's Resources whatever the Offerings, a service's too (owner, 2026-12-27)

#### CardDatesAndStatuses.test.tsx (8)

- **Start date and End date, straight after the name** (4)
  - a resource card asks for both, and keeps what is typed as an ISO date
  - a partner card asks for both
  - an activity card asks for both once it is a one-off
  - is read as a real day or not at all; a founder has a start date only
- **a dropdown with one option is shown as text** (2)
  - the Group of a category that has the one group is text, and the card is filed in it
  - a card of a category with several groups keeps its Group dropdown
- **the status "+" adds another status row** (2)
  - adds a row of Partners & Suppliers beside the first status, names its supplier, and takes it away with the ×
  - a status row is saved and read back

#### CategoryHelp.test.tsx (2)

- **the help of a category's header** (2)
  - Equipment (one group in Infrastructure): the path ends on Devices & Tools, and its "i" says that group's text, not a general sentence
  - Vehicles (two groups) says one line for each

#### costInGroup.test.ts (4)

- **a card that changes its category or group starts its Frequency again** (4)
  - says Select (empty) for a group that offers several, and keeps nothing of the old frequency
  - takes the only frequency a group offers
  - takes the unit with an only Per unit frequency
  - says Select where there is no group

#### CostOptions.test.tsx (15)

- **the options of the cost model** (6)
  - each group has its own, and each option its billing type
  - a courier's or a campaign's option has no billing type
  - the billing type locks the driver: Percentage is % of Rev, a Lump sum is One-time, a Fixed amount Monthly or Annually
  - choosing an option sets the driver, keeps one it allows, and sets the unit of a Per unit option
  - a saved option is kept only when it is one of the group's
  - a saved option that was merged reads as the option it became, with its figure
- **a card that lacks its option or its period** (4)
  - is incomplete without a cost option, in a group that asks for one
  - a card of a group with no options is not asked for one
  - an upfront franchise fee also needs its amortisation period
  - a supplier or partner is asked for its option from the start
- **the cost option on the card** (5)
  - shows the Cost option, no Billing type, and the choice locks the Frequency
  - a Percentage option's price is its Rate (%), the default rate of the Global Settings shown while it is empty; no Rate override
  - a Fixed amount is a price, not a rate, and offers Monthly or Annually
  - an upfront franchise fee is One-time (not shown) and asks for the amortisation period
  - a supplier's card has the Cost option above its price

#### CostRow.test.tsx (12)

- **the frequencies and units of a group** (3)
  - a group offers its own frequencies, Every two years only in Licences (owner, 2026-11-20 13:31 UTC+2); one it does not know offers the default seven
  - a group has its units, "unit" always among them; one unit besides "unit" is text
  - fills what the group fixes, once a price is typed: the one frequency, and a Per unit price's unit; and keeps what is there
- **the cost row of a card** (6)
  - keeps Every two years on a card that already holds it, in a group that offers it no longer
  - a group with several frequencies lists only its own
  - a group with one frequency shows it as text; a One-time one is not shown at all
  - Per unit shows the group's units beside the Frequency, with no label; another frequency shows none
  - one unit besides "unit" is text
  - a quantity takes whole numbers, and decimals when the unit is an hour, a metre, a litre or kWh
- **the lower rows** (3)
  - Useful life is not asked on the card of an asset bought
  - a Warranty is a tick on equipment, with its date in a Calendar beside it once ticked
  - a Percentage price is a rate: its label says %, no cell holds a unit, and no second rate is asked (owner, 2027-01-01)

#### delivery.test.tsx (10)

- **BusinessCapabilityEditor Delivery** (5)
  - asks one total a unit, with no row a person: the people come from the card that plans it (Questions 19 s4.33)
  - lists each Offering on the Delivery tile as a link that opens THAT Offering's Delivery card alone, floating, under the caption 'Delivery'
  - asks LC1 on Capacity & Delivery: the Legal Entity's Gaps and Cover read in once, each ticked skill with its cover, or a link to the Activities
  - sets a Delivery card's order number at the card's padding edge: no box of its own to the left of it
  - carries no static explanation: the paragraphs sit behind the "i" of the hours label
- **Capacity & Delivery, Questions 19 (owner, 2026-11-17)** (5)
  - asks DV6 for sessions (the hours then a session's), DV9 and DV10 for a product, and DV12 in place of Constraints, each tick opening its own question
  - shows the session's facts from the Offering card, plans on the average of the least and the most where no sessions are dated, and costs what each one needs (DV14 to DV17; owner, 2026-12-18 07:49 UTC+2; Questions 19 s4.33)
  - moves a saved Constraints text once into Other, one row a sentence
  - says what one sale uses and the resource that limits the sales (owner, 2026-12-14 07:40 UTC+2)
  - draws the 85% mark on every bar

#### deliveryTeamOffering.test.tsx (7)

- **a new Delivery Team card** (2)
  - starts with the first Offering ticked and keeps its last tick
  - is taken away when left with nothing else written
- **a Staff card's pay periods (Questions 19 s4.27)** (5)
  - offers the periods its country pays by
  - shows the least pay in the period typed
  - tells each country's pay law in the Price "i"
  - shows the employer's own costs on the pay, by country (Questions 19 s4.28)
  - names New Zealand's ACC work levy by the main activity (Questions 19 s4.28)

#### Extras.test.tsx (15)

- **where an extra is offered** (3)
  - a bought space has its tax and charge, a bought vehicle its road tax, a person Allowance, Commission and Bonus
  - a producer has its duties; a landlord or lessor those of what it rents: its Cost option, else what is connected to it
  - what is connected is what rents from the supplier
- **how extras are kept** (2)
  - only a figure typed is kept, cleaned to its kind; an unknown extra is dropped
  - a Deposit on a rented Premises card moves to its landlord; one with no landlord stays
- **the extras that are costs** (3)
  - a bought space's tax is Annually and its charge Monthly; a person's Bonus is Annually and Allowance Monthly; a commission is a calculated line, a duty is the goods' own kind, a minimum is no line
  - a landlord's Deposit is an asset returned later, and counts only while a space is rented from it
  - a lessor connected to a rented vehicle prices it for the Qty
- **the extras on the cards** (7)
  - a bought space offers its tax and charge as ticks; a figure typed is kept; unticking clears it
  - a landlord's card shows the extras of what is connected; nothing connected, nothing
  - a lessor connected to a rented vehicle shows a Qty before its price, and Road tax
  - a producer offers its minimum and duties; a people card and a founder Allowance, Commission and Bonus
  - every extra's unit is in its label, a quantity in the price's own unit; after the cell only how it is counted (owner, 2027-01-01)
  - a producer priced Per order asks no Minimum order; one already typed stays (owner, 2027-01-01: "Too many extra options, try to tailor")
  - a founder card offers Allowance, Commission and Bonus

#### founders.test.tsx (25)

- **BusinessCapabilityEditor founders' roles** (4)
  - asks one Frequency for the salary, and no hours (Questions 19 s4.19)
  - shows each founder's roles from the Founders Profile, read-only
  - reads the roles a Legal Entity saved before the Founders Profile existed
  - points to Founders & Ownership when a founder has none
- **BusinessCapabilityEditor founders' Responsibilities** (8)
  - counts what is done of all of them, beside the label
  - shows only the rate beside the label, no word before it
  - starts a list of more than five folded, and unfolds it from its arrow
  - keeps what is done out of the list, in a Completed fold under it that starts folded
  - starts a list of five or fewer folded as well: every list is collapsed by default
  - stands the numbered list at the card's content edge, and its Completed row under the Responsibilities arrow
  - collapses the list again every time the dialog opens; toggling inside an open dialog works
  - has no arrow and no count while there is nothing to list
- **a Partnership / Provider's Responsible** (3)
  - is called Responsible
  - is not shown at all in an organisation with ONE founder: no label, no text, no empty row (he is still responsible)
  - keeps an explicit choice among several founders, and leaves it to the user with several or none
- **the Responsible tick on a Capability card** (5)
  - is ticked by default, next to the label, with the dropdown (tick, then label, then dropdown)
  - unticking removes the field for that card and clears the choice; re-ticking brings the dropdown back empty
  - starts unticked from a stored responsibleOff, and a card without the key is ticked
  - an unticked activity is not given the founder its single Performer would make responsible
  - shows no tick, no label and no dropdown with ONE founder
- **BusinessCapabilityEditor a founder's month, from their work (Questions 19 s4.19)** (5)
  - asks no hours, and shows no month while their work takes none
  - shows the busiest month as a sum in words: the activities' hours and the month's total
  - keeps no Leave on the card: a founder's Leave and tasks are the Workbook's Taskbook's (owner, 2026-12-17; Questions 19 s4.17)
  - ends a Links line with the activity's hours for the founder, in the muted ink, never wrapping (Questions 19 s4.12)
  - lays the founder card's head out as the other cards: the number at the body's edge, the name 8px after it

#### GeneratedInsurances.test.tsx (6)

- **withNewInsurances** (5)
  - a named premises gets an Insurances card in Infrastructure, linked both ways, annual, to be priced
  - a card with no name yet gets none; it gets one when it is named
  - is made once: not again after the card is renamed or its Insurances card is removed
  - an Offering machine, workshop, event or delivery vehicle gets one in the Offering's Documents & Rights, with its Offerings; a desk gets none
  - keeps the insurance links through the reader
- **the editor** (1)
  - naming a premises makes its Insurances card

#### OfferingResourceGroups.test.tsx (4)

- **Offering's Resources are filed by category and group** (4)
  - opens a category on a box for each of its fixed groups, and a group on its cards
  - keeps the cards with no category yet in a No category tile
  - gives an Offering resource a Category, then a Group, from the fixed lists and without Other…
  - offers no Other… for an Infrastructure resource's Group, and no Other tile in a category

#### OfferingShares.test.tsx (9)

- **the shares of the Offerings a card is linked to** (3)
  - by default, by the hours each uses where the Offerings have delivery hours, else by revenue; the user's own split totals 100% or the card is incomplete
  - saved splits are read once: Units become the user's own split in percents; a typed split stays the user's; equal parts take the default; stray shares are dropped
  - a deleted Offering takes its share with it; a generated card gains an Offering at 0, never over 100%
- **what an Offering card lacks** (1)
  - a link to an Offering, and shares that total 100%; a card of Infrastructure needs neither
- **the cost of a card shared by Offerings** (1)
  - a fixed cost is shared by the card's basis; a cost paid per unit carries no shares, each Offering paying it in full
- **the shares on the card** (4)
  - one Offering shows no percent and no question; two ask "How is it shared?", by revenue while no Offering has delivery hours, each percent a record
  - My own split starts from the split shown and says what is left to share
  - a cost paid per unit shows the ticks alone: each Offering pays it in full
  - ticking a third Offering keeps the typed shares and starts it at 0; unticking one takes its share away

#### ownerPayFloor.test.tsx (2)

- **the owner's pay against their Minimum Pay** (2)
  - raises a salary typed below it to it, and keeps one at or above it
  - holds nothing without a loan: the budget is asked only then

#### ParentChild.test.tsx (30)

- **the pure rules of the card -> activity choice** (3)
  - reads an old answer's derived activity (it named its card in sourceId) as the activity the card chooses: the same activity, now an ordinary one
  - keeps the activity a card already chose, and leaves an activity of the user's own alone
  - a card with the Status Activity and no activity chosen is incomplete: Activity is missing; choosing one completes it
- **the activity of a card in the editor** (4)
  - is an ordinary activity card: the common head, a number, a name box and a remove x, and no message about a card it follows
  - keeps its own name when the card is renamed: the activity does not follow the card
  - stays when the card's Status changes
  - stays when the card is deleted
- **the Activity row under the card's Status** (8)
  - is one row, Activity, with the chosen activity and a link symbol beside it; there is no Open Activity line, no alarm
  - lists the activities of the place that have not ended at the card's Start date, each as Name (Category), then + Add
  - makes a new ordinary activity with + Add: filed in Operational, starting with the card, chosen and named in a box; nothing else changes
  - choosing Activity as the Status creates nothing: only the Activity row appears, to choose from
  - a further status row of Activity shows the same Activity row
  - opens the card above its activity, stacked, each with its own box name; Back closes both
  - closes the whole pair with Escape
  - the activity opened in the pair is edited in place: renaming it renames the choice shown on the card
- **a card's number is its place in the view it is listed in** (1)
  - numbers an Offering activity within its category, so the tile and the opened card agree
- **several Workspaces** (1)
  - adds a Workspace card with the + of the Workspace category tile; left blank it is taken away, filled it stays and is one more category card
- **the Workspace as a Category of a resource** (2)
  - lists Workspace first among the Categories; choosing it turns the card into a Workspace card that keeps its id, cost and links
  - maps Partners & Suppliers to Rent on the way into the Workspace, and back on the way out; the id and the cost stay
- **the Workspace fields live in the merged Resource card** (3)
  - shows the Workspace fields in the normal resource card, with its Category cell, and no standalone form
  - has no kind list any more: the old Workspace dropdown and its Other name are gone, whatever kind an old answer held
  - deletes a Workspace card with its x, the first one too
- **an old Workspace answer is read into Workspace cards** (3)
  - turns a single old workspace into a card of the Workspace category: its id kept, its name the type's label, nothing lost
  - turns several old workspaces into several cards, keeping their ids; an Other one is named by what was written; an untouched one makes no card
  - an answer with no workspace has no Workspace card
- **a new Resource card is filed with no Category** (2)
  - is incomplete: Missing Category, then Group once a Category is chosen; the counted answer leaves it out
  - is what the Resources section's Add Card makes: its Category cell reads Select and the card says what is missing
- **a generated card its parent stops naming** (2)
  - asks first; Cancel keeps both, Continue removes the generated card
  - does not ask about an activity the user made on their own
- **a generated card replaced by another** (1)
  - keeps the screen as the data is while the question is asked: Cancel leaves the first activity chosen

#### PartnerCardSweep.test.tsx (1)

- **every Supplier & Partner card, every group, option and driver: a figure's unit in its label (owner, 2027-01-01)** (1)
  - sweeps

#### PaymentPlan.test.tsx (11)

- **the rules of a payment plan** (6)
  - equal shares total 100%, the last taking what rounding leaves
  - instalments are dated evenly from the Start date to the End date
  - Deposit & Balance pays the first on the Start date and the balance on its own date, else the End date
  - a plan is incomplete when ticked with no type, when the percents do not total 100%, or when a payment has no date
  - a card with a ticked plan that does not total 100% is incomplete
  - is read clean: a known type, whole digits for a count, percents and real dates
- **the plan on the card** (5)
  - is offered on a Per project price only
  - Deposit & Balance: two rows, each an amount, a percent and a date; the deposit is paid at the Start date and the balance follows
  - Instalments: a two-digit number beside the type makes that many numbered rows; a new number makes them again
  - Milestones: a stage row with the + (an x on the ones after), then the amount, percent and date; the total must be 100%
  - unticking keeps nothing hidden on screen, and the card is complete again

#### productionInputs.test.tsx (2)

- **a Production card's Inputs list** (2)
  - lists each group under its heading with its + New card line, couriers out, a supplier with a material connected listed once as the material
  - makes a new card from its line, with the Offering ticked, and puts it in the row

#### RentAndBuy.test.tsx (7)

- **a space or a vehicle** (7)
  - offers Exists / Free, Rent, Activity and Buy
  - any other card keeps Exists / Free, Partners & Suppliers, Activity and Costs
  - Rent names a supplier of the ONE group of the place, with a link symbol, and 'Other…' makes one in that group
  - in the Offering the Rent group is Landlords, Leasing & Warehouses
  - Buy asks for the price its group buys with: a space One-time with no Qty, a vehicle Per unit with a Qty
  - moving a card into a space group turns its Partners & Suppliers into Rent and its Costs into Buy, and back
  - a rented space is incomplete until its supplier is named; a bought one until its price is

#### SupplierCascade.test.tsx (6)

- **Category, Group, Name** (5)
  - shows the Group first, with only the groups that connect to the resource, and the Name once the Group is picked
  - the link symbol appears beside the chosen name and opens that card with this one; there is no 'Open …' line
  - a chosen name shows its own Group, kept in the list where it does not connect; changing the Group clears the name
  - 'Other…' makes a new card in the Group picked, and chooses it
  - one group that connects is shown as text, and its suppliers are offered at once
- **a partner or supplier card has its Group** (1)
  - shows its Group, with every group of the place in the list; the group picked decides whether it is a Partner or a Supplier

#### TailoredPartnerCards.test.tsx (13)

- **change 1: Paid by country, with a Custom number of days** (3)
  - each country lists its own terms, and every list ends with Custom
  - a Custom term is paid its days after delivery, at most 120; a saved term the country does not list reads as Custom with its days
  - the card offers its country's terms; Custom opens Custom (days), and another term closes it
- **change 2: a contractor asked by how they charge** (2)
  - Per project asks the Days to deliver and the Payment plan, no Hours and no Paid; Per hour asks the Hours and Paid, no Days
  - an answer already typed stays shown
- **change 3: a landlord by what it rents, its property tax by the country's name** (3)
  - the property tax is named as each country names it
  - the Cost option says which extras the card asks, and a figure already typed stays
  - the card shows Business rates in GB and Council rates in NZ
- **change 4: a producer in three ticks** (2)
  - Free over follows a Delivery charge typed; Imported reveals the duties and the clearance, and unticking it clears them
  - a duty saved before shows Imported ticked
- **change 9: the Group list in the Offerings' order** (3)
  - the groups a form calls for come first; nothing is hidden
  - a card moved to another group drops the Paid, Imported and Days to deliver the new group does not ask (Questions 2 s3.1, behaviour 6)
  - delivery times are typed in days: a lead time and a Calendar Time saved in weeks read as their days, and On order pays the days ahead

#### timeOff.test.tsx (3)

- **Time Off, weeks a year** (3)
  - a Staff card asks no Weeks Off, and a saved one is left behind
  - asks an Admin Team card its Working Hours, the saved hours read as Working Hours
  - says under a Staff card's Working Hours what the hours past the law's week add, in the US and not in Great Britain

### src/components/interview/editors/

#### ProcessLibraryEditor.test.tsx (5)

- **ProcessLibraryEditor, as it behaves today** (5)
  - draws a row for each process, its name in its Process name cell
  - writes what is typed into its process
  - adds a process after the one whose + is pressed
  - moves a process down and up
  - removes a process, and clears the last one rather than removing it

### src/framework/engine/capability/

#### activityHours.test.ts (5)

- **the hours the activities take (the time budget, T1; Questions 19 s4.7)** (4)
  - takes an ongoing activity's hours every month from its start
  - spreads an activity with an end date over its months, its hours in all
  - counts only the people who perform it, and only hours given
  - adds every activity up by person
- **the activity hours each Offering carries** (1)
  - gives a linked activity to its Offerings by its split, shares an unlinked one by delivery hours, and leaves out dated activities and partners

#### activityPlacement.test.ts (4)

- **placing an activity's hours** (4)
  - puts a key day on a working day: the first after, the rest before
  - spreads a one-off's hours evenly over its open days (12 hours over 5 days, 2.4 each; 3 each with a holiday)
  - places a session each week on its day at the opening, by turn one person a week takes it all
  - runs the sessions only between the Deliver card's Start and End dates (Lumen's free opening Saturday has no paid session)

#### datesAway.test.ts (2)

- **dates away** (2)
  - keeps each row's dates and kind as saved, a Holiday where the kind is unknown
  - lays every day of leave on the Calendar, each kind named, its link the person's Leave in the Taskbook

#### offeringActivities.test.ts (11)

- **the cards each Offering's answers make** (9)
  - by Type and answers
  - makes them named for the Offering, in their places, dated
  - follows the Offering's name and answers; goes while untouched, stays once edited
  - names Prepare in the Offering card's words, by What is one sale?
  - keeps a made card on its own Offering, even once edited; the founder's own card in its place keeps its own
  - makes the session itself, with its Duration and the setting up and clearing away inside it
  - an untouched Prepare made weekly before becomes one-off
  - a card the founder deleted is not made again for that Offering
  - the founder's own card can stand in its place
- **the dates Tiles works out** (2)
  - makes the first month's sales before the opening, at the making's rate, and orders the Lead weeks before
  - names a card that starts before the one it waits for has ended

#### offeringActivityHelp.test.ts (5)

- **what an Offering-made card often needs (owner, 2026-12-27 06:56 UTC+2)** (2)
  - lists a Service's preparation by what they have at the end
  - lists the making by the product's kind, and a common list for the rest
- **the Documents & Rights a made card's Resources "i" names (owner, 2026-12-27 11:03 and 11:30 UTC+2)** (3)
  - names a Service's cover and the children check in the country's own words
  - names the music licence by country on a session card, and nothing on a card with no documents
  - keeps short forms in capitals and puts every other name in a small letter

#### openingStock.test.ts (6)

- **the opening stock from the Taskbook's hours** (6)
  - adds up two founders' hours: Aoife and Cian fill their opening hours, 10 hours a bag, 3 to 28 February 2025 with St Brigid's Day closed, make 30 bags
  - lowers the stock for leave and public holidays: Tama's weekdays, 8 hours a bike, a day off on 4 July and Matariki take 8 hours, 22 bikes, 23 without the holiday
  - counts a unit still finishing as stock from the day it is ready: Jake's boards cure for a week, 9 on the opening day and 3 after it
  - leaves a unit partly made at the opening out: 256 hours at 12 a throw are 21 throws, the 22nd is finished after the opening
  - never counts more under way at once than the Units: three people on one loom weave no faster than its busiest weaver
  - lays a card with no rows of its own in the opening hours too: two founders, 20 days of 8 hours each, 32 bags

#### openingStockSpeed.test.ts (3)

- **the opening stock plans each person once a read** (3)
  - lays each person's days for each stretch of the plan once
  - lays no plan again when the plan's answers have not moved
  - answers the same place and Opening Date with the same holidays

#### partnerGroups.test.ts (4)

- **partnerGroupInfo** (4)
  - opens a supplier's Group with the rule, then the group's text and the staff line, the country's status test as its source
  - gives a supplier group that does no part of the job no staff line
  - gives a partner the partners' rule and no staff line
  - leaves the source out for a country without a status test, and gives nothing without a type

#### production.test.ts (25)

- **Production on an activity card (Questions 19 s4.24)** (5)
  - offers the section on a Production card, and of the cards an Offering makes on Make the products only (owner, 2026-12-27)
  - makes whole runs only on a machine's Hrs, times the Rate's units and the Unit's Qty
  - gives a one-off its whole period and no month
  - makes nothing while the Unit, its Hrs or the Rate are missing
  - reads a saved section, keeping numbers only and each input once
- **Opening stock (the opening stock plan, C1, C1b and C2)** (5)
  - counts a one-off's runs ready by the opening: Lumen's first throws, 10 to 31 March, are all 12 ready on 1 April
  - waits the Delivery card's Calendar Time: hot sauce that matures 4 weeks counts from runs 6 weeks before, not 2
  - counts a routine card started before the opening at its rate over the days before it, and nothing from a card that starts at the opening
  - gives each Physical product its stock: made by its Production cards, or bought in as the fewest sales its stock cards serve
  - serves the first sales from the stock and carries the rest
- **Dates that cannot work (the opening stock plan, C7)** (3)
  - finds a Production card that starts before its Unit, its Inputs or the workspace
  - finds stock that its supplier's lead time has arrive after the work that uses it
  - reads the supplier a second status names beside the stock card's cost, as the stock orders do
- **Machines on Production cards (the production plan, rules 5 to 11)** (9)
  - reads the rate from the machine's card and runs the Unit's Hrs on each of its Qty, never more than its card holds; helpers add nothing
  - gives a hand machine its people's hours over the run (part-made work carries over), a crew's over the crew, and a machine that needs no one a steady flow
  - adds up what every Unit row uses an hour, over its Hrs, with a linked helper's Hrs following the first row
  - gives each of the Unit's Qty a Taskbook lane: the second kiln is <id>#2, a linked helper none
  - gives a space no Hrs and a steady flow from its typed rate
  - limits an Offering by its slowest card, and books a machine's hours across its cards
  - flags in the Taskbook: Team hours outside the runs, a short crew, too many sharing, mixed runs and too many at hand machines
  - measures the machines' floor, with a quarter more for walkways, against the spaces' floor
  - reads a saved machine, keeping only known answers
- **the lines under a Production card's Unit (owner, 2026-12-27: "It is a hand loom")** (3)
  - a hand machine says a person makes it, with no hourly rate and no Offering name
  - a machine that runs keeps its output and hourly rate
  - the month is in whole units, as Capacity & Delivery counts them

#### resourceSupplierGroups.test.ts (4)

- **RESOURCE_SUPPLIER_GROUPS** (4)
  - names every resource group of each place, and only groups of that place
  - lists only the groups that connect: Business Consumables names Goods & Equipment alone
  - every resource connects to a group, and every group to a resource except Agencies & Influencers (owner, 2026-12-27 16:50 UTC+2)
  - an unknown resource group offers every group

#### skills.test.ts (6)

- **LC1, the skills the business still needs (Capacity & Delivery; owner, 2026-11-16 20:25)** (5)
  - the Legal Entity's Gaps and Cover are read once: Gaps as Other rows, one a sentence; Cover as the Notes
  - the parser keeps the skills only once they are saved
  - a skill's cover is the Team of its group's activities: Marketing; Selling and Customer service, Sales; Making and Delivery, Production; the rest Infrastructure
  - each example's needed skills read with their cover; a group with no one on its Team is not covered yet
  - the Review lists each skill not covered yet, linking to Capacity & Delivery
- **Delivery: only the people who give working hours** (1)
  - keeps a contractor, leaves out a courier and a payment service, keeps one that says its hours or holds some

#### timeThereIs.test.ts (4)

- **Capacity & Delivery from the cards** (4)
  - shares the Delivery card's one total by the Team hours of the card that plans it
  - counts the people a session over the sessions the Taskbook dates, else at the average of the least and the most
  - leaves out the day another Offering's sessions take, where the making is laid on other days
  - gives the time there is from the Opening Hours less the closed days and Dates Away, and the most an Offering can sell in it

#### workshopChoice.test.ts (3)

- **Which workshop? (the Offering-made cards plan, step 4)** (3)
  - reads the card ticked for the Offering
  - ticks the chosen card and unticks the others, with their share
  - makes a Workshop & Storage card for A new one

### src/framework/engine/

#### CapabilityDescriptions.test.ts (1)

- **the Capability descriptions** (1)
  - give every Capability its own text, and Foundation only its own

#### CardExtras.test.ts (10)

- **duties on import (percent of cost)** (5)
  - are lines of the goods' own kind: the card's price times the rate, per unit like the goods
  - a saved customs duty and other duties read as one duty on import, their sum
  - clearance and handling stays one line per shipment
  - Sending to customers is a cost of each order, shown where the maker sends an Offering it serves or a figure is typed
  - an extra not ticked (no figure) adds nothing
- **a person's commission (percent of revenue)** (1)
  - is a calculated line of the revenue it follows, not a fixed cost
- **the minimum order (X6)** (2)
  - without a minimum the cost follows the units sold
  - buys the minimum when a purchase is needed, carries the excess, and buys nothing while stock covers the demand
- **when a supplier is paid (S1)** (2)
  - 30 days after delivery pays each month's materials a month later, owed meanwhile, and the balance sheet still balances
  - 14 days after pays part in the next month; On order pays its Weeks to deliver ahead, a prepaid cost meanwhile

#### CostNature.test.ts (22)

- **rule C1: a card split around the Opening Date** (6)
  - rent of 1,500 from 3 months before the opening is 4,500 of Pre-Operating Expense, then OpEx
  - a one-time cost dated before the opening is wholly a Startup Expense
  - the same one-time cost dated from the opening is OpEx (C15), and a cost with no date follows the rules from the opening
  - a monthly payment that straddles the opening counts only its days before it (the opening stock plan, C3): 1,250 from 17 March is 604.84 before 1 April; from 1 March, 1,250
  - a deposit paid before the opening is an asset returned later, outside the budget and its contingency (the opening stock plan, X1)
  - a manual change applies from the opening only: the months before it stay in the budget (C13)
- **rule C4 and the capitalisation limit on one unit** (3)
  - a laptop at 1,500 with a limit of 500 is CapEx; 3 stools at 120 each are OpEx
  - before the opening an asset below the limit is a Startup Expense, not OpEx
  - with no limit set, a purchase of a physical asset is an asset
- **rule C2: a service linked to an asset is added to it** (3)
  - an oven of 4,000 and an installation of 800 are one asset of 4,800: CapEx at a limit of 4,500, though the oven alone is below it
  - the installation is bundled whatever its own invoice size
  - a service with no link is a Startup Expense before the opening and OpEx after it
- **rule C3: a lump sum by its cost option** (3)
  - an upfront franchise fee is an intangible asset: CapEx, the limit never applies to it
  - a set-up fee or an initial licence is a Startup Expense, never amortised
  - from the opening a set-up fee is a one-time OpEx and a franchise fee stays an asset (amortised from its purchase date)
- **rule C5: a Percentage cost is COGS, whatever its date** (1)
  - a gateway at 2.5% on pre-orders before the opening is COGS and is never charged to the startup fund
- **rules C6 to C8 and C15 from the opening** (3)
  - an Offering card with a Per unit or Per project driver, or in Materials, Delivery Team, Delivery Running Costs or Site Hire, is COGS
  - a recurring fixed cost is OpEx, in Infrastructure and in the Offering
  - an Infrastructure card with a Per unit driver is OpEx (C15)
- **rule C14: opening stock** (2)
  - a Materials & Stock card dated before the opening is a separate cash line outside the budget
  - a card priced per unit is bought as its price times its Qty, also where each sale uses part of it (DV17): 9 kg at £85 a kg is £765, 12 boxes at £2.20 are £26.40
- **rule F1: the Total Pre-operational Budget** (1)
  - is CapEx + Startup Expenses + Pre-Operating Expenses: 30,000 + 5,000 + 9,000 = 44,000

#### DemandCapacity.test.ts (56)

- **demandResult: answers saved with one model** (12)
  - gives nothing without a model
  - direct estimate
  - sales funnel: 40 prospects, 15% qualified, 25% buy gives 1.5
  - sales funnel is incomplete without every figure
  - referrals: 3 at 40% gives 1.2
  - repeat customers: 120 buying 3 times a year gives 30 a month
  - contracts: 12 bids, 25% won, 1 unit gives 0.25 a month
  - contracts: units default to 1
  - marketplace: 800 visitors at 2% gives 16
  - subscription: 1 new at 5% cancelling levels at 20 active in about 45 months
  - subscription with no cancellation has no level
  - a direct estimate becomes an Other figure; a funnel stays calculated
- **demandResult: several customer sources** (8)
  - adds the sources: a funnel of 0.9 and referrals of 0.6 give 1.5
  - a source can be a figure, whatever its type
  - an incomplete source is left out, the others still count
  - repeat customers come from the customers the other sources bring
  - the recommended come from the customers the other sources win, and join the base repeat purchases come from (P2)
  - repeat customers need another source to count
  - a recurring Offering: the sources give new clients, cancellations the active ones
  - keeps the sources through saving and loading
- **capacity: the founders' hours** (8)
  - a founder has no limit: the check reports their hours without a capacity or a shortfall (Questions 19 s4.19)
  - before a person starts, the others who deliver the Offering do their part (Questions 19 s4.6)
  - after a person's End date, the others who deliver the Offering do their part again (K1)
  - the staff with hours a month they can give, from the Offering's and the organisation's Human Resources cards
  - counts only the staff named on a Delivery card when the Delivery cards are given (a receptionist delivers no Offering)
  - recurring work comes first; external hours are not capacity
  - flat monthly sales (no seasons yet, Questions 18, 2.3): the busiest month is the first at the level, with no shortfall and whole figures
  - effort from before the split counts on its first deliverer
- **hours a week or a month** (2)
  - a week is 52 / 12 of a month
  - a retainer's weekly hours per client count as monthly
- **numbers as typed** (2)
  - reads a single comma or point as the decimal separator
  - reads numbers glued together by other characters as nothing
- **guards for figures saved before the limits** (3)
  - reads a percentage within 0 to 100
  - stops a count at its maximum
  - counts Repeat Purchases Each and Units per Contract of 0 as not entered: 1
- **the channels that bring an Offering's customers, from its sources (owner, 2026-11-12: "Fill it from the sources")** (2)
  - are each source's channel, once, in the sources' order; a source with no channel adds none
  - read each source's channel as saved, and keep the ticks saved before readable but not counted
- **offeringChannelRevenue (owner, 2026-11-14 20:25)** (1)
  - files each Customer Source's expected sales x price x items under the subchannel it names
- **Capacity & Delivery, Questions 19 (owner, 2026-11-17)** (3)
  - a session's hours are shared by its customers (DV6); a batch's set-up is spread over its units, each person in proportion (DV9, DV10)
  - the hours a person beside the founders can give
  - what can hold up delivery is read and said (DV12); a saved Constraints text is kept as saved until the card moves it
- **one owner for the build-up (Questions 20, 15.1; 2026-11-21)** (2)
  - builds a recurring Offering up as its Demand works it out: the clients of the first month to the level, in its months
  - keeps the stream's own build-up where Demand gives no months (a one-off Offering, or no cancelling), and a month-by-month list always
- **What limits an Offering's sales (owner, 2026-12-14 07:40 UTC+2)** (2)
  - lists each resource one sale uses with the sales a month it allows, the smallest first; a founder sets no limit (Questions 19 s4.19)
  - leaves out a resource whose figures are not given
- **demandResult: After another Offering** (3)
  - follows the other Offering's sales, its new clients for a retainer
  - not counted without the plan, without an Offering chosen, or where it leads back
  - always worked out: an entered figure is not read
- **demandResult: Capacity** (1)
  - sells the share of the capacity filled
- **demandResult: Repeat customers by how often they come back** (2)
  - buys the purchases of their first year
  - reads Repeat Purchases Each where saved before
- **demandResult: Visitors by place** (1)
  - adds a line for each place: visitors x Buy (%), or stockists x orders x units
- **the limit line** (1)
  - has no verb to agree with a plural name (owner, 2026-12-28)
- **the online shop's rate filled in (owner, 2026-12-28 14:36 UTC+2, "Yes": 2%, explained in the "i", the founder changes it)** (3)
  - gives a Norwich candle maker's own web shop 2%, so its 900 visitors a month sell about 18
  - keeps a rate the founder typed, and leaves Etsy, a studio and a landing page empty
  - fills the web shop's place of a source by place, and leaves the studio's

#### demandReaders.test.ts (11)

- **the typical ranges in a rate's i** (3)
  - gives online shop visitors the shops' range, its reference last, and the typical figure as the placeholder
  - gives a shop's visitors none
  - gives the tenders won theirs, and a Bristol consultancy's funnel the textbook's whole-funnel line, its placeholder kept: no study supports a landing page rate
- **the market-size check** (1)
  - says the customers a year as a share of the market's band, never changing a figure
- **the Identity answers in the source suggestions** (1)
  - proposes Contracts or tenders where the business sells to government
- **Ready from (every Offering has one since 2026-12-22, the Offering cards plan, section 5.8)** (2)
  - moves Begins to the month it is ready where that is later than the opening, else the Opening Date's month
  - starts paying customers once a free trial ends, its days to the nearest month
- **the time to buy moves the first sales (P1)** (3)
  - starts a Sales funnel's sales the shorter time to buy after the plan's first month, where the plan starts with the business
  - moves nothing where the plan starts after the opening, the buyers decide at once, or no funnel or tender wins it
  - starts an Offering ready after the opening the time to buy after its Ready From
- **Per from the Offering's answers** (1)
  - leaves one unit where what one sale is (O25) says it, a choice only where it leaves one

#### DemandRecheck.test.ts (5)

- **the Demand recheck (Questions 18, section 2.5; owner, 2026-11-14 12:00)** (3)
  - the time to buy follows who decides: the longest the answers name
  - on impulse or out of habit, or with no one named, there is none
  - the funnel's middle step is a trial where a Profile compares by a demo, trial or sample
- **each Offering's revenue a month (owner, 2026-11-14 14:17)** (1)
  - is the expected sales x the price x the items per order; an Offering with no price is left out
- **the Customer Source a subchannel's customers come by (owner, 2026-11-14 17:44)** (1)
  - a shop on the website brings visitors; a main website, a landing page or social media a sales funnel

#### PartnerGroupHelp.test.ts (19)

- **the partner and supplier groups carry the help text of the help-texts document** (18)
  - has fifteen groups, each with a text
  - Alliances & Networks: its text is the document's, word for word
  - Goods & Equipment: its text is the document's, word for word
  - Business Services: its text is the document's, word for word
  - Creative & IT Services: its text is the document's, word for word
  - Property, Vehicles & Facilities: its text is the document's, word for word
  - Technical Support: its text is the document's, word for word
  - Revenue Partners: its text is the document's, word for word
  - Accreditation Bodies: its text is the document's, word for word
  - Producers & Wholesalers: its text is the document's, word for word
  - Logistics & Fulfilment: its text is the document's, word for word
  - Contractors & Advisers: its text is the document's, word for word
  - Agencies & Influencers: its text is the document's, word for word
  - Venues & Organisers: its text is the document's, word for word
  - Landlords, Leasing & Warehouses: its text is the document's, word for word
  - Platforms & Payments: its text is the document's, word for word
  - is read through partnerGroupHelp, and says nothing for no group
  - keeps no dash that reads as an em dash
- **every resource group carries the help text of the document** (1)
  - has a text for each, taken from the document

#### ResourceStatuses.test.ts (5)

- **a resource's status (stage C)** (5)
  - a card's status follows the group it is filed in: Rent and Buy are a space's, Partners & Suppliers and Costs another card's
  - a Buy asks for its group's price: a space One-time, a vehicle Per unit; what is there is kept
  - Provided and Partners are one status, Partners & Suppliers, in a saved answer; the Workspace's Provided is Rent and its Costs is Buy
  - Needs Investigation is no status: an old answer's is cleared, on a people card too, and said in its description
  - a resource card offers four statuses, a people card the same and a space or a vehicle four of its own

#### Responsibility.test.ts (15)

- **an Activity's Responsibility, set by its Performers** (6)
  - is the one founder among the Performers
  - is that founder even beside partners and providers
  - follows the Performers to a different single founder
  - is a choice with two or more founders, and the choice is kept
  - stays empty with no founder among the Performers
  - is the only founder of a one-founder organisation
- **a Partnership / Provider's Responsible** (2)
  - is the founder of a one-founder organisation while nobody is chosen -- derived, nothing written
  - keeps an explicit choice, and with two or more founders, or none, is what was chosen (empty until then)
- **a Strategy Objective's Responsible** (1)
  - is the sole founder while nobody is chosen (no field to choose in) -- derived, nothing written; a choice or several founders leave it as chosen
- **the Responsible tick (responsibleOff): no responsible by choice** (3)
  - an unticked activity has no responsible, and the Performers rule does not give it the sole founder
  - an unticked partner or objective has none, even with one founder
  - is stored only when off: reading drops anything else, so older data is unchanged
- **the categories of an activity** (3)
  - **an activity's category (stage B), read from saved answers** (3)
    - an Infrastructure activity's category is the category it is filed in; a made category is listed with its name
    - an Offering activity saved without a category is Production; one saved with a category keeps it, and an unknown one is Production
    - an answer saved before the nine categories: an activity whose category its place no longer has is in No category, its old category named in its description

## Business: Financials: every test

The money: costs, prices, funding, the cash flow and position, the forecast and the founders' period, the owner's minimum pay and the survival budget.

### src/components/interview/editors/

#### FinancialChart.test.ts (5)

- **the one chart part (Design 2 s14, One chart part for every money chart)** (5)
  - puts gridlines at round amounts inside the range, zero among them
  - labels a month each quarter, each half year past 36 months, and always the last
  - says where cash is lowest and the months it marks, in order
  - takes the break-even from the Profit & Loss: revenue against the costs, the first month revenue covers them
  - says the deepest loss and the month the profit holds from

#### FinancialEditors.test.tsx (20)

- **FinancialFoundationEditor folding** (1)
  - draws each funding source as a tile whose card opens from it (owner, 2026-11-18 12:41: "make the Funding Sources into tiles")
- **FinancialSustainabilityEditor folding** (5)
  - draws each revenue stream as a tile whose card opens from it
  - shows the frequency's label on a stream's tile, not its raw id
  - says the three pricing lines beside the price, always: the full cost, the market and what an hour earns (Questions 20 s1)
  - keeps a low-income Segment's suggested price out of the market's upper third (Questions 20 s12.4)
  - formats a stream tile's price as money and drops an empty unit
- **FinancialFoundationEditor number limits** (1)
  - refuses an interest rate over 100%, a minus sign and more than 600 payments
- **FinancialSustainabilityEditor number limits** (1)
  - refuses an Upfront share over 100% and letters in a price
- **FinancialSustainabilityEditor price options (Questions 20 s29)** (1)
  - turns one price into two options, the price their average by share, and back to one price when the second goes
- **the plan's income tax setting (Global Settings)** (1)
  - asks for a basis, with none chosen at first, and a rate from 0 to 100 with two decimals
- **a revenue stream's Begins & Payment and Orders & Delivery** (2)
  - stand as boxes of the shared bands, Begins & Payment then Orders & Delivery
  - ask about orders only where the Offering has a cost per order
- **FinancialSustainabilityEditor starts from Page 1 (phase 5f, 2026-11-09)** (2)
  - starts Charged from one sale and how often (O25, O28f), and shows the Payment Timing as the record of When do they pay? (O30)
  - keeps the page's own stream over the starts, and saves the starts with the first thing written
- **Financials' chapters** (2)
  - draws Revenue & Pricing as Financial Foundation, writing nothing until a field is changed
  - draws Costs, Funding & Position as Financial Foundation alone
- **a revenue stream's card, 2026-11-20** (4)
  - says what the competitors charge under the price, writing nothing into it
  - says the competitors' prices once: with a price, as the Economics' Market line, not under the price
  - folds Volume from Each Month, open while it holds no month, with its count
  - charges a stream as its customers buy, in one click

#### FundsBlock.test.tsx (16)

- **the funds before and after the opening** (3)
  - the Costs tile asks for the Opening Date while there is none
  - works out the budget before the opening, the Startup Contingency and the cash to raise: 30,000 of CapEx + 10% = 33,000
  - works out the Operational Contingency: OpEx a month, the target and the months to reach it
- **the Costs and Funding Need sections with the cost nature and the cash to raise (I7)** (4)
  - is read only: the totals on top, then the cost of each Offering (Questions 20, 15.2); every cost in full is the Inventory's, and nothing is typed
  - says what the Global Settings contribute: the Opening Date, the capitalisation limit and the reserves
  - shows the Total Pre-operational Budget once, as the Launch budget tile, the cash to raise with the contingency under it
  - the Establishment need is the cash to raise before the opening: the 30,000 of CapEx and its 3,000 contingency, not counted again as running costs
- **fundingNeeds and financialPosition with a launch** (2)
  - a launch replaces the one-time costs it counts and the running months before the opening
  - no launch without an Opening Date after the first month
- **Cost of each Offering, with an Offering sold (Questions 20, 15.2)** (1)
  - draws a tile for each Offering with its full cost, and floats its card: what one sale costs as a sum in words, its variable costs, its share of the fixed costs, the full cost (A5; Questions 20 s15.2)
- **Costs by group (Questions 20, s1)** (4)
  - lists the running costs by the group where each was recorded, the largest first, and a group opens to its own costs, each a share of the whole
  - names the three largest expenses besides the founders' pay, and each opens the card where it was recorded
  - says the cash to break even, the Total Funding Need, with the month the cash stops falling
  - says what to do when the money recorded does not cover the cash to break even (owner, 2026-12-14 07:59 UTC+2)
- **a price never under its full cost (owner, 2026-12-15 11:02 UTC+2; Questions 20 s12.5)** (1)
  - raises a price left under its full cost by a cost to that cost, by itself (Lumen's throws typed at £100)
- **the Revenue Streams dialog carries the whole of the revenue (A3 and A4, approved 2026-12-15; Questions 20 s20)** (1)
  - gives the revenue a month, break even, break even with a fair pay and each stream's share

### src/framework/engine/

#### BusinessForecast.test.ts (55)

- **the forecast's accounting conventions** (4)
  - a sole proprietor's own self-employment tax: on 92.35% of each plan year's profit, in no statement (Questions 19 s4.30)
  - a sole proprietor's founder pay is drawings, and the balance sheet still balances
  - reward crowdfunding is pre-sales, its fees a finance cost, and the balance sheet still balances (Questions 20 s22, s24)
  - a company's founders are paid a salary; a grant is never capital
- **Quillfield: an unresolved funding gap** (12)
  - the Current Situation is drafted from the Business System
  - reads the Foundation once a draw: the same sessions give the one reading until the work in hand ends (Research 12, s4)
  - the Strategy System reads the financial plan's dates
  - the Funding Need covers the whole plan
  - the loan's repayments are scheduled
  - the Financial Forecast says, under the Cash-Flow Forecast, whether each loan's repayments are counted
  - the gap is found: $10,700 in hand against $26,678
  - the $15,000 being sought still leaves cash short once it is repaid
  - the stress test: short as planned, and more so in every worse case
  - what it would take: any one of these closes the gap
  - before and after: the cash without any funding runs below the cash with it (Questions 20 s28)
  - what if: prices 30% higher close it; a $16,000 loan does not
- **Quillfield: the documents tie together** (22)
  - names the channels' journey stages as the page does, and their new channel names
  - negative cash is funding still to be found, and the balance sheet still balances
  - profit kept in the business is Sustainability's monthly result
  - founders' pay is the owner's drawings in the plan and the canvas
  - the funding request reconciles
  - with a grant sought instead of a loan, the funding request speaks of no repayments
  - the Current Situation draft says the market and the competition, each Segment (Questions 21, sections 2.3 and 10)
  - SW2 offers each quadrant the suggestions its answers support (Questions 21, sections 2.3 and 10)
  - the Funding Request says the contingency funds the Funding tile showed, from the Global Settings (Questions 20, section 14)
  - the Financial Plan's Funding Need has a Loan repayments column only while a loan is recorded
  - the plan runs in the standard order: the request, then the financials, then the Appendix
  - the funding request states its terms, debt and equity, period and repayment
  - the projections: Year 1 by quarter, the later years by year, capital expenditure and assumptions
  - the plan carries every saved answer the review asked for
  - the forecast exports as a document
  - the canvas: crucial work, resources by kind, streams by segment
  - the documents' formatting: whole amounts, one date format, bold labels
  - the forecast tables: no all-zero lines, year subtotals by month
  - each financial signal is said once, and capacity once
  - Risks names the SWOT's weaknesses and threats themselves
  - the Financial Forecast PDF/Markdown is landscape, and a wide monthly forecast is one table per year
  - splitMonthlyTableByYear keeps the Opening column with Year 1 only, and each year's own subtotal
- **the forecast statements' structure** (10)
  - Lumen: the cash flow's activities each add up, and together make the net change in cash
  - Quillfield: the cash flow's activities each add up, and together make the net change in cash
  - equipment and deposits are investing; capital, loans and drawings financing
  - Lumen: the balance sheet is classified, its groups add up, and it balances
  - Quillfield: the balance sheet is classified, its groups add up, and it balances
  - a loan's next 12 months of repayments are current, the rest non-current
  - Lumen: the profit and loss runs by nature down to profit before tax, then its income tax
  - Quillfield: the profit and loss runs by nature down to profit before tax, then its income tax
  - Quillfield: profit, less the owner's drawings, is the profit kept in the business
  - the quarterly view: four quarters and the year, adding up to the annual figures
- **income tax in the forecast** (7)
  - saved answers without it load as not chosen, and the page asks for it
  - not chosen yet: the statements stay before tax, and say so
  - not chosen yet: the statements are as they were before income tax was asked
  - pass-through: no tax at business level, net profit is the profit before tax
  - Lumen at 25 percent: tax on each year's profit, accrued, and paid the next year
  - Quillfield at 25 percent: tax on each year's profit, accrued, and paid the next year
  - the Business System export says which basis is used

#### FounderPeriod.test.ts (10)

- **a founder's Frequency, migrated** (5)
  - lumen calculates what it did before, to the cent
  - quillfield calculates what it did before, to the cent
  - lumen calculates what it did before with its Global Settings, to the cent
  - quillfield calculates what it did before with its Global Settings, to the cent
  - the weekly fixture, its salary kept to the cent, calculates what it did within that
- **migrating one founder** (5)
  - hours given a week make the monthly salary a week's
  - hours given a month (or before any choice) leave the salary as it was
  - an answer saved with its Frequency is never migrated again
  - a salary kept with more than two decimals is rounded to the cent, once
  - a year's salary and hours are a twelfth a month

#### offeringEconomics.test.ts (7)

- **the cost of each Offering (Questions 20, 15.2: time-driven activity-based costing by the founders' delivery hours)** (5)
  - shares the running costs at a rate for each delivery hour available, and charges an Offering's own costs to it alone
  - shares by revenue where an Offering gives no hours per sale, and where no delivery hours are known
  - shares by revenue where the founders have no delivery hours available, with no division by nothing
  - says what a sale gives where its price is below its direct cost
  - ranks the Offerings by what a delivery hour of each earns, the most first (CIMA limiting factor)
- **the staff's hours in the rate, a partner's not (Questions 19 s4.6)** (1)
  - adds a Staff card's hours a month and its hours a sale to the founders'; a partner's hours stay out
- **a card that plans an Offering's delivery is counted once (Questions 19 s4.33)** (1)
  - shares the running costs over the hours the card plans, never over the card and the sales together

#### OwnerMinimumPay.test.ts (5)

- **the Personal Survival Budget** (2)
  - gives the household's costs less its income, never below nothing, and nothing with no costs typed
  - is kept on the Legal Entity's founder only once typed: a founder saved before stays as it was
- **the owner's minimum pay in Costs** (3)
  - is a monthly line of its own, under Founders, read as founders' pay, where no salary is set
  - is not counted where the founder has a salary, nor where the household needs nothing from the business
  - reads the owner's Survival Budget tile where there is one (Questions 20 s18): its Minimum Pay, before the founder's card

#### PaymentScheduling.test.ts (14)

- **a Per project card, paid in full or by its plan** (10)
  - not ticked: the whole price on its Start date
  - Deposit & Balance: a percent on the Start date, the rest on the End date (or its own date)
  - Instalments: equal payments from the Start date to the End date
  - Milestones: a percent on each stage's date
  - the plan moves the cash, not the cost: the total is the same, and Qty counts the projects
  - a plan that is not complete (the percents do not total 100%) leaves the price paid in full on the Start date
  - a payment dated before the plan is already spent
  - a Per project card of Qty 3 is three projects
  - a card with no Start date and no plan is still a cost of each project sold, as in an earlier answer
  - a project dated before the opening is wholly in the Total Pre-operational Budget, for all its projects
- **a Per unit cost follows the units sold** (1)
  - is charged on the units of the Offerings it is linked to, month by month, as a cost of sales
- **the forecast with a payment plan** (3)
  - counts the whole cost in the month of the Start date, and the cash on the plan's dates
  - owes what is not yet paid under the plan, and the balance sheet still balances
  - holds as prepaid what is paid before the cost is incurred

### src/framework/engine/financial/

#### Amounts.test.ts (9)

- **parseDecimal** (3)
  - reads a single separator as the decimal point, whatever follows it
  - reads both separators as an amount does: the last is the decimal point
  - gives nothing without a number, or with numbers glued together
- **parseAmount** (4)
  - reads amounts as founders type them
  - keeps its thousands reading for money
  - gives nothing where digit groups are glued by other characters
  - reads spaces between groups of three digits as thousands
- **a fixed currency in a label** (2)
  - is its symbol where that says which currency it is, else its code
  - follows the label, and the accessible name keeps the code

#### CalculatedLines.test.ts (51)

- **month positions** (1)
  - a date falls in a plan month, counted from the plan start
- **employer on-costs and key-person or health cover (X3)** (4)
  - each country's own employer tax and pension on the pay (Questions 19 s4.28): two clerks at 3,000 in Ireland pay 11.40% PRSI and 1.5% MyFutureFund, 774 a month
  - Australia: no national employer tax, the 12% super guarantee
  - no on-costs on owners' drawings
  - key-person or health cover: the headcount x the card's own price, when a key-person card exists
- **channel fees, royalties and partner commissions (X4, X5)** (7)
  - the Channel Fee Table, by the card's name: Stripe on 100,000 of revenue and 4,000 orders is 2,800
  - a payment service's card with no price is charged from its fee row; a rate typed replaces the row's rate, once, and its fixed fee still counts (change 10)
  - prices that include VAT: the fee is taken of the whole price the customer pays (Questions 20, section 11)
  - a card of no channel in the table uses its own rate, on the revenue of its Offerings
  - a royalty on sales: the revenue x the rate, the card's override first, then its price, then the default of the Global Settings
  - a partner commission follows the revenue of its Offerings and stops at its End date
  - finds the row of the table by the channel's name
- **depreciation and amortisation (X1, X2)** (8)
  - an asset bought before the opening wears from the Opening Date: 12,000 over 10 years is 100 a month, into COGS (it helps to make the offering)
  - an Infrastructure asset goes to OpEx; the card's own useful life beats the group's default
  - the services bundled into the asset are depreciated with it: an oven of 4,000 and an installation of 800 over 4 years
  - an asset with no useful life of its own or its group's is not depreciated, and it says so
  - an asset whose group has no life typed takes its country's own (owner, 2026-12-28, "C - Go on")
  - an End date stops the line
  - an upfront franchise fee is amortised over the period the user gives, from the Opening Date: 20,000 over 8 years is 208.33 a month
  - a franchise fee with no period of its own takes the Global Settings' years for franchise rights: 10 by default, 20,000 is 166.67 a month
- **opening inventory (C14, X11)** (2)
  - the cash is a purchase before the opening, and it reaches COGS as units are sold: 8,000 of stock, 100 units a month at 2 is 200
  - never more than the stock held
- **which lines are written off at the opening (X12)** (1)
  - a Startup or Pre-Operating Expense before the opening is listed; a cost from the opening is not
- **income tax: Page 4's Plan Settings own the rate (Records 2, section 5.5.6)** (1)
  - is the Financial Foundation's rate, whatever the Global Settings hold
- **the forecast with the calculated lines** (5)
  - the balance sheet balances in every month, and the cash flow ties to cash
  - shows the calculated lines: on-costs, fees, depreciation and amortisation, the opening inventory sold, the accumulated start-up row
  - keeps the cash of the Startup Expenses in the months they fall
  - income tax uses the rate of Page 4's Plan Settings
  - without the calculated lines the forecast is as it was
- **the fees a subchannel pays (Questions 18, section 1.4; owner, 2026-11-14 12:00)** (3)
  - the defaults start from the checked rates, Stripe Terminal before Stripe, each country its own row (owner, 2026-11-15 15:10)
  - a row with no rate, or not available in the country, is never charged
  - the fee on a sale: the sale x (commission + chargeback) + the fixed fee (Etsy on a £95 sale: about £10.78, the 0.48% regulatory operating fee and the listing in)
- **a share of revenue charged on each Offering's own revenue** (7)
  - 2% of A's 6,000 and B's 4,000 is 120 and 80, whatever the 70/30 shares say
  - with no shares saved, both carry the full rate
  - a channel's share of revenue: only what each Offering sells through the expense's own subchannels
  - **fees follow where they pay (owner, 2026-11-17 09:09, option (a))** (3)
    - shares the revenue equally among the Purchase subchannels, none to Discover, and the uncovered own part to the payment services
    - charges a fee on what is paid at its subchannel, a payment service never on a marketplace sale, a commission on its source
    - with no fee at the Online Store, the payment service takes the Online Store's part too
  - says how many months the opening stock lasts at the expected sales
- **the VAT or GST a marketplace adds to its fee (owner, 2026-12-14 10:27 UTC+2: fees per marketplace)** (3)
  - a business not registered pays the tax on Etsy's, eBay's and Amazon's UK fees; a registered one reclaims it
  - each country's own rate; no tax where the marketplace adds none or the row is the founder's
  - the fee shown where it is paid carries the tax, with its note
- **a marketplace with no fee card takes its fee all the same (owner, 2026-12-14 10:27 UTC+2: fees per marketplace)** (3)
  - charges Etsy's row on the half of the revenue paid on Etsy
  - adds the VAT when the business is not registered, and says so
  - never twice: a subchannel holding a fee card is charged through the card
- **each sale pays where it is made (the sales plan's D9, owner's go 2026-12-28 15:30 UTC+2)** (3)
  - gives each place its own sales, an event's place its sales at each run, and sales made nowhere named follow the placed ones
  - charges a marketplace only on the sales made there: none at the fair, the studio's part through the card
  - takes no Etsy fee on the units the fair sells in its month
- **a marketplace's selling plan and joining fee (owner, 2026-12-14 10:27 UTC+2: fees per marketplace)** (3)
  - Amazon: £0.75 an item while that is less, the £25 Professional plan once it is not
  - Not On The High Street: the £199 joining fee once, in the first month it sells, plus VAT when not registered
  - Etsy has no plan line

#### ContingencyFunds.test.ts (10)

- **the Startup Contingency Fund (F2) and the cash to raise (F6)** (3)
  - 10% of a Total Pre-operational Budget of 44,000 is 4,400, and 15% is 6,600
  - the cash to raise is the budget + the contingency + the opening inventory, which is outside the contingency base: 44,000 + 4,400 + 8,000 = 56,400
  - with no Opening Date there is no budget before it
- **the Operational Contingency Fund (F3, F4)** (7)
  - takes the monthly OpEx of the lines that are OpEx from the opening
  - a target of 3 months of OpEx 4,000 is 12,000
  - months to reach the target: startup fund 4,400, OpEx 4,000, target 12,000 takes 64 months at 3%, 38 at 5%, 19 at 10%
  - startup fund 6,600 at 3% takes 45 months
  - nothing is set aside when the startup fund already equals the target
  - the fund starts at the opening with the startup fund and grows by the monthly share until it reaches the target (4,000 at 4% is 160 a month)
  - cannot be reached with no OpEx or no rate

#### costShares.test.ts (2)

- **costGroups** (2)
  - groups the costs, the largest group first, each line a share of the whole total
  - leaves out costs of nothing and has no groups when nothing is spent

#### demandPattern.test.ts (12)

- **the demand pattern (B3)** (9)
  - a Cardiff potter's mugs, bought for sales, seasons or planned gifts: a gift peak on the GB home goods figures, November the busiest
  - bicycle repairs in Cork, bought urgently: a level need
  - children's swimming lessons in Calgary: term-led, level as Canada publishes no monthly figures for classes
  - a Perth coffee subscription: level, with the sale weeks named
  - tax returns in Austin: deadline-led on the US accountants' quarters, January to March the busiest
  - a business buyer is budget-led and level; a product to people with no season follows its kind's shop figures
  - a Galway wedding photographer: life-event-led on Ireland's marriages by month, August the busiest and January the quietest
  - weddings in the south: an Auckland florist is busiest in February, a Melbourne celebrant in April, both quietest in winter
  - a Leeds birthday cake maker and a baby gift box: level, as births change little from month to month
- **the months line (B4)** (3)
  - names the busiest and quietest months, the periods with their census share, the last day to order and the source
  - a level Offering says why it is level
  - weddings name the marriages' source, and birthdays & new babies the births'

#### FinancialModel.test.ts (41)

- **numbers written back as text** (1)
  - half a unit is never five hundred
- **percentages, counts and decimal-only boxes read as decimals** (3)
  - 12.500% is twelve and a half, 33.333% a third
  - three owners of 33.333%, 33.333% and 33.334% own it all
  - money saved as 1.200 or 12.500 keeps its thousands reading
- **months** (1)
  - Month 1 is the plan start; earlier months count as Month 1
- **cost consolidation** (3)
  - reads Legal Entity expenses and Page 3 costs, with their sources
  - the page's classification is laid over a read cost, within its limits
  - costs fall in the months their frequency says
- **recording costs once, and in the right shape** (12)
  - a Page 3 price per unit is a variable cost per unit
  - an 'Other' cost can be reclassified on Page 4
  - an old Other frequency on Page 3 is cleared (the card is incomplete till one is chosen) and its words are kept in the description
  - **a possible duplicate needs a similar name, the same price and frequency, and the same source** (7)
    - the same name, price and frequency in the same section is flagged, with its text
    - the same name, price and frequency on two pages, named the same, is flagged
    - the same name with a different amount is not flagged
    - the same name and amount at a different frequency is not flagged
    - Trade mark registration £220 and Trade fair stand £3,000 are not flagged
    - similar names, same price, but unconnected sources (different pages, different names) are not flagged
    - name similarity is conservative
  - in-kind contributions are not cash
  - only significant obligations are listed
- **resource quantities** (2)
  - a count other than 1 multiplies the price; empty, 1 or 0 does not
  - a saved quantity that is not a number moves into the description
- **costs shared by Offerings** (2)
  - a per-unit cost is paid by each; a fixed one is shared out
  - an Offering saved before the list is still linked
- **the Legal Entity, read as the financial pages read it** (2)
  - capital of 10,000 is ten thousand
  - an organisation not yet registered can be complete without a date or numbers
- **the Brand Inventory is complete as its help asks** (1)
  - one icon and one logo, each an SVG or a PNG
- **Strategic Themes are optional** (1)
  - 1.4 is complete with a Strategic Period and no Themes
- **guards for figures saved before the limits** (8)
  - a loan of 999999 payments is repaid in at most 600
  - a negative interest rate charges no interest, never a negative one
  - a saved Periodic source becomes at most 99 instalments
  - a negative milestone, cost or capital counts as nothing
  - an ownership share is read within 0 to 100%
  - items per order below 1 count as 1
  - an average order at or above Free Over pays no Delivery Charge; below it, or with Free Over empty, it pays the charge
  - items per order and months to normal stop at their limits
- **the financial plan's months in the Financial pages' titles** (2)
  - run from the Plan Start for the Plan Length
  - say nothing until a Plan Start is chosen
- **price options (Questions 20 s29)** (3)
  - their average weighs each price by its share, out of the shares given
  - are kept on a stream, three at most, and dropped when there are none
  - read in words in the documents

#### funderChecks.test.ts (8)

- **the loan's repayments, from the business's own cash** (6)
  - covered: a year at a time from break even, each year's own cash pays its repayments
  - short: the year names its months and how much it falls short
  - the months before break even are not asked: the money raised repays them
  - the equipment's wear is no cash: its depreciation is added back to the business's own cash (IAS 7 para 20(b))
  - no break even in the plan: not covered
  - a loan still asked for counts too; no loan, no check
- **match funding: a grant's share of the costs leaves the rest to the business** (2)
  - a grant paying 70% of the costs: the other 30% against the other money
  - in kind is not money; a grant paying all of them asks nothing

#### fundingAndPosition.test.ts (44)

- **funding** (4)
  - Expected ≠ Confirmed ≠ Available: the specification's grant
  - planned money is pending, not available
  - an equal-payment loan: payment, interest and the last payment clearing it
  - an interest-free, equal-principal loan divides evenly
- **financial position** (8)
  - the specification's gap: €20,000 needed, €15,000 confirmed
  - what is left over once the money in hand and confirmed covers the need (the Total Funding Need's detail)
  - the operating need: running costs until revenue covers them
  - a one-time cost paid before the plan starts is not in it
  - a cost per order is shared by the items in an order
  - runway: €6,000 against €1,000 a month lasts six months
  - founders' capital is read from the Legal Entity as available
  - a cost saved with another currency counts in the organisation's (one currency, Research 15)
- **revenue and break even** (9)
  - a gradual build-up reaches the normal volume
  - month by month: each entry holds until the next
  - a split payment moves half of each sale to later
  - the specification's break even: ≈2.86 projects on €2,000 fixed
  - per-unit costs on Page 4 become the stream's variable cost
  - break-even time, exhaustion and the buffer between them
  - what-if: a higher price brings break even forward
  - zero revenue is a valid model, and exhaustion is still found
  - exhaustion before break even is a financial risk
- **fixes from the financial review** (10)
  - a loan charges interest from the month it is drawn
  - a first quarterly repayment one month after drawing carries one month's interest
  - a saved Periodic source reads as its Instalments, stopping at its total
  - a saved Other source reads as One-time, its words kept in its Conditions
  - instalments arrive in their months, each its own amount
  - an annual cost first paid before the plan keeps its month
  - an annual charge: its cost per unit is spread with its price
  - an annual charge paid upfront arrives at the start of each year
  - a month-by-month stream has a normal level and breaks even
  - no revenue is not break even, even with no costs
- **the Loan Repayments note** (5)
  - a pending loan's repayments are not counted until it is approved
  - a confirmed loan's repayments are counted from their first month
  - a loan without a name is named by its type, and quarterly repayments say so
  - with no loan there is nothing to explain, and no column
  - the rule names where a pending loan's repayments are counted
- **the Workspace's optional Deposit** (5)
  - reads tolerantly: absent is none, and no line is gathered
  - flows once as a one-time Establishment Deposit line, at the plan's start, from Infrastructure → Workspace
  - SEVERAL Workspaces: each costs its own rent and deposit, the first keeping its old ids; the old single workspace is read as the first
  - only while the Workspace costs money, and the founder can still reclassify it
  - Lumen's £3,750 rent deposit is the landlord's, once: no manual 'Rent deposit' beside it
- **a funding source saved under Internal** (1)
  - is read under Other, its type, amount and status kept
- **the Funding Type list in groups** (1)
  - every type of a category that groups its types has a heading
- **a funding source's name is who funds it** (1)
  - a saved provider becomes the name; a founder's capital keeps its founder

#### fundingFees.test.ts (3)

- **a source's fees** (3)
  - money in hand when the plan starts: the fee comes out of the opening money
  - money still to come: the fee is paid in the month it arrives
  - planned money has no fee yet; an empty cell is none

#### fundingSchemes.test.ts (9)

- **funding you can apply for (Questions 20 s27)** (5)
  - opens the UK schemes to a new company limited by shares, each with what the app cannot tell
  - says what to change: a sole trader is not open to SEIS, an older trade is past it
  - a US sole proprietor can ask the SBA but must form a company for Regulation Crowdfunding
  - Ireland's microfinance counts people and turnover; Australia lists nothing
  - counts the months traded at the plan's first month
- **a loan card's conditions under its scheme (Questions 20 s27.1)** (4)
  - finds the scheme by the card's name in its own country only
  - reads the Start Up Loan's fixed rate on the day the loan starts: 6% before 6 April 2026, 7.5% from it
  - says what does not fit: over the limit, too long, variable, a fee
  - leaves a lender's rate to check unless it is in the SBA's range, and asks for Futurpreneur's year of interest only and 1% fee

#### oneSaleUses.test.ts (4)

- **oneSaleUses** (4)
  - lists what each sale pays for, largest first, the percents last
  - leaves out assets bought and dated project payments, and multiplies a partner's part of an hour
  - reads a fee the Channel Fee Table charges as charged: its rate and its fixed fee an order (owner, 2026-12-17)
  - a rate typed on a fee card replaces the table's rate, and the table's fixed fee an order still counts

#### OpeningStockCost.test.ts (4)

- **the opening stock at cost (the opening stock plan, C3)** (4)
  - Lumen: 18 throws woven in the opening hours March's other work and the break leave (Questions 19 s4.35) ready on 1 April and a 19th on 3 April, the yarn of the two orders before the opening (65 cones), the labels, the packing (tissue, care cards, postal boxes and carrier bags) and the first workshop kits, £3,501.51 of materials and £795.27 of March's studio costs at normal capacity (the weaving the settled sales take, the sales plan's D2), all reach the cost of sales as they sell
  - Lumen's studio deposit is an asset returned later, apart from the launch budget
  - neither example has a date that cannot work (C7)
  - Quillfield sells no physical product: no stock, nothing moved

#### ownContributions.test.ts (5)

- **ownContributions** (5)
  - Great Britain: Class 4, 6% between the profits limits and 2% above
  - United States: self-employment tax on 92.35% of the earnings, Social Security up to the wage base
  - Canada: both halves of CPP and CPP2; in Quebec both halves of the QPP and QPP2 (the law by place proposal P2)
  - splits the profit by Ownership, else equally; none in Ireland, Australia and New Zealand
  - nothing on a loss

#### planStartDay.test.ts (4)

- **an activity's period begins on the plan's worked-out first day** (4)
  - Lumen: the plan begins in February 2025, not the saved April 2025
  - Lumen & Loom Studio: no running card starts before its period
  - Quillfield Automation: no running card starts before its period
  - a Start date before the plan's first day still gets the note

#### priceRange.test.ts (6)

- **priceRange** (3)
  - never suggests under the full cost, and counts the sustainable price at the expected sales
  - takes the market's third for the position, and fully booked hours move it up
  - says when the sustainable price is above what the market pays
- **a price never under its full cost (Questions 20 s12.5)** (1)
  - a price under the floor is raised to it, to the penny above; at or over it, it stands
- **the floor** (2)
  - covers its own fees: a price raised to it pays the fee on itself
  - counts a dated project cost of the Offerings as a year's, a month at a time; a launch cost linked to none stays a one-off

#### pricesAtCost.test.ts (2)

- **no saved price waits for the raise to its cost** (2)
  - Lumen & Loom Studio
  - Quillfield Automation

#### revenueBuildUp.test.ts (2)

- **an ongoing Offering's build-up** (1)
  - clients add up as joining less the share cancelling: 0.5 a month, 10% leaving, 2.34 in month 6, never the straight line's 1.57
- **repeat purchases** (1)
  - none in the first month, a twelfth more each month, the full level from month 13: 18 a month with a quarter repeat start at 13.5

#### revenueUnits.test.ts (2)

- **a stream's Per, by how it is charged** (2)
  - each charge lists only the units its price can be per, Other last
  - an earlier Subscription or Licence reads as Client, on a stream and on a competitor's range

#### salesThroughYear.test.ts (7)

- **the monthly patterns from the official figures (B2)** (3)
  - every series averages one; GB home goods peak in November; a country or kind with none stays level
  - a level year keeps its total, and an event's own sales come once on top
  - closed days stop the walk-in sales of their month only (B5): half the sales in person, a quarter of August closed, August sells 12.5% less
- **growth a year by place (G1)** (1)
  - each place grows by its own rate: 12 a month at 15% and 4 at 10% reach 13.8 and 4.4 after a year
- **posting only on what is sent (S1)** (2)
  - a sale handed over in the studio or at a fair pays no delivery charge and no courier
  - a resource ticked on the posting card falls on the units sent, one on a studio or fair card on those handed over, one on both on every unit
- **whole units, rounded up (U1)** (1)
  - shown rounded up, the money on the exact figure

#### salesWays.test.ts (3)

- **the ways that fit** (3)
  - Lumen's throws: the studio seen, Etsy and the customer referrals lead; a throw is never a free sample
  - Lumen's workshops: the studio, the customer referrals, then the ways that work from the first day
  - Quillfield's audit: a business buyer, so no presence or promotions; the demo and the referral partners lead

#### sessionMinimum.test.ts (4)

- **Min and Max kept in order as a field is left** (4)
  - never lets the Min be 0 or under what covers a session's costs
  - brings a Min above the Max down to it, unless the costs need more, when the Max rises
  - raises a Max under the Min to the Min
  - leaves empty boxes empty

#### stockLine.test.ts (16)

- **the stock line (the doc Stock in Tiles, S1, S3, S4, S7)** (7)
  - Lumen: the Handmade Chelsea stand runs every November from 2025, so its sales come in November
  - Lumen: 19 throws ready at the opening, the last on 3 April; the weaving fills the opening hours (Questions 19 s4.35), so the first year makes more than the expected sales take, and the stock says so
  - more are made than the sales take every month: the stock grows, and it says so
  - Quillfield makes nothing, so it has no stock line
  - the sales need more than the stock holds: it runs out, and says in which month
  - making as much as the sales take gives no warning
  - gifts are read from the Free Sample place's Given Away / Month, by Offering
- **money follows stock (the doc Stock in Tiles, S2)** (1)
  - Lumen: the yarn is bought for the throws made, and what is not yet sold is Inventory
- **a stock card priced on its supplier's card (main status Partners & Suppliers)** (1)
  - Lumen with its yarn priced on a yarn supplier's card: the yarn is still ordered for the throws made, from that supplier
- **what is made each month follows the Taskbook (the sales plan's D2, owner's go 2026-12-28 15:30 UTC+2: "follow it for calculating precisely the stocks")** (2)
  - Lumen: the weeks of leave make less (26 to 29 August 2025, 26 to 30 January 2026)
  - Lumen: the cards in turn each make their own months, the build-up's from April to October 2025, the settled card's from November, each filling the opening hours
- **the money sells no more than the stock holds (the sales plan's D3; owner, 2026-12-28 15:03 UTC+2: "sales cannot be more that the number that the organisation can produse")** (2)
  - Lumen with three times the Etsy visits: the stock runs short, and the revenue counts only the throws it serves
  - Lumen as it is: the stock serves every expected sale, its growth and busy months included, so nothing is held back
- **a supplier's delivery charge and when its orders are paid (supplier terms S1, S2)** (3)
  - each month's orders pay the charge once, none where their value reaches Free over
  - the orders are paid when delivered, their Weeks to deliver after they are placed, or as the supplier's terms say from then, and the balance sheet still balances
  - the delivery charge is a cost of sales in the month delivered, paid on the supplier's terms

#### survivalBudget.test.ts (7)

- **the survival budget** (7)
  - starts living expenses at the Universal Credit standard allowance, one person or a couple, none with family or in a shared home
  - makes one row for each kind of dependant counted, at the government's amount for that many
  - counts the owner's half with a partner, adds the debts, takes away the income, never below 0
  - never counts a row below its least: a lower typed amount counts as the least
  - starts living expenses at each country's own least, turned into a month, and none in Canada
  - counts each country's child amounts: by age, the first child apart (NZ), or the household's size (US)
  - reads a saved budget safely

#### taskbookCosts.test.ts (7)

- **the Taskbook's costs** (5)
  - costs nothing with no staff and no added Hrs (both examples)
  - pays a staff week's hours past the card's Working Hours at the hourly pay
  - adds nothing for a week within the card's Working Hours
  - costs nothing for a partner's or a supplier's Hrs: they are not in the Taskbook, their card holds their cost (owner, 2026-12-21)
  - gives a Staff card's planned hours week by week, and the contract they make (Questions 19 s4.28)
- **overtime by the place where the business works (the law by place proposal P2 and P3)** (2)
  - pays California's daily overtime on the hours past 8 a day, which the federal week leaves out
  - pays British Columbia's daily overtime, and Ontario's (the country's row) none within its 44-hour week

#### taxLosses.test.ts (14)

- **a loss carried forward** (7)
  - GB: the whole of a later profit can be relieved
  - IE: the whole of a later profit can be relieved
  - CA: the whole of a later profit can be relieved
  - AU: the whole of a later profit can be relieved
  - NZ: the whole of a later profit can be relieved
  - US: at most 80% of a year's profit (IRS, Publication 536)
  - a loss is never taxed, and `taxable` uses nothing up until the period closes
- **the tax on profit, named by the legal form** (7)
  - GB Ltd: Corporation tax
  - IE LTD: Corporation tax
  - US C-Corp: Corporation income tax
  - CA Corporation: Corporation income tax
  - AU Pty Ltd: Company tax
  - NZ Ltd: Income tax
  - a sole trader, a partnership or no form yet: Income tax

## Strategy: every test

The Strategy System: its choices, dates, roadmap and its zoom.

### src/components/interview/editors/

#### roadmapTooltip.test.tsx (6)

- **placeTooltip** (3)
  - sits above the element, from where it is first visible
  - goes above or below, never beside: on the side with more room, never over the element
  - never leaves the window
- **StrategicRoadmapEditor tooltips** (3)
  - shows a bar's full name and dates on hover, and hides it on leave
  - shows an Initiative with its Objective's dates on keyboard focus, and Escape hides it
  - does not stand in the way of the wheel

#### roadmapZoom.test.tsx (9)

- **roadmap zoom arithmetic** (3)
  - zooms in on wheel up and out on wheel down, and only when the level can change
  - moves a bar's name in by as much as the bar is hidden, never past the bar's end
  - keeps the moment under the pointer in place when the track widens
- **StrategicRoadmapEditor wheel zoom** (6)
  - switches to months on wheel up and back to quarters on wheel down
  - leaves the wheel to the page when the level cannot change
  - makes one step per gesture and adds up small trackpad deltas
  - ignores the wheel outside the timeline and sideways scrolling
  - gives every year heading its own box and every bar a pin offset
  - places a bar on its months at both levels

#### StrategyDates.test.tsx (10)

- **StrategicPeriodEditor Objective dates** (2)
  - clears End when Start moves past it
  - keeps End when Start stays before it
- **StrategicRoadmapEditor Objective bars** (4)
  - draws a bar only for a complete period that runs forwards
  - numbers bars by their own order in the Theme, not the Theme.Goal.Objective path
  - says the periods fall outside the Strategic Period when they do
  - still says no Objective has a period when none does
- **StrategicPeriodEditor Objective Responsible** (2)
  - is the Capability cards' side-label row (label beside a dropdown that takes the row) with several founders
  - is not shown at all with ONE founder -- no label, no dropdown, no empty row -- and with none
- **the Responsible tick on a Strategy Objective** (2)
  - is ticked by default next to the label; unticking hides the dropdown and stores responsibleOff; re-ticking brings it back empty
  - shows no tick with ONE founder

#### StrategyFoundationEditor.test.tsx (4)

- **StrategyFoundationEditor data-rail markers** (1)
  - marks every sub-section with the id the section rail expects
- **the SWOT's starts** (1)
  - show a rated change's line once, though the saved starts already hold it (round of 2026-11-20 18:35 UTC+2, batch C)
- **SW2, Which of these fit you?** (1)
  - writes a ticked suggestion into its quadrant's list and keeps the founder's own lines (Questions 21, section 10)
- **the SWOT by the ratings (owner, 2026-11-22 21:23 UTC+2: "Fix the SWOT using the rating system")** (1)
  - writes a rated change's line straight into the Opportunities or the Threats, moves it with the rating, and asks no tick for it

### src/framework/engine/choices/

#### StrategyChoices.test.ts (7)

- **the Strategy page's choices** (5)
  - starts SW1 with the Segments' changes ticked and first, then follows what the founder saves
  - turns a change rated 4 or 5 into an Opportunity and 1 or 2 into a Threat, 3 into neither
  - starts SC1 from the fullest pair of quadrants, the first two lines counting double; only SO or WO early on
  - offers and starts SC2 by the stage
  - writes the Compass draft, a part with no answer left out (Questions 21, 2.4)
- **a Metric's unit** (2)
  - offers Number, Percentage and Currency only
  - reads a saved Custom unit as one of them, keeping any words in the Description

## Business documents: every test

The documents built from the answers, the Review, and the export: every printed figure and word matches the app.

### src/components/interview/editors/answer/

#### renderPageAnswers.test.tsx (3)

- **a part that loads when first needed** (3)
  - hides the page's rails while it waits, and until the rails have followed it
  - draws at once, with no mark, once its code has arrived
  - the page's rails, bullets and arrows, are not shown while the mark is on the page

### src/components/workbook/

#### FinancialDocuments.test.tsx (4)

- **the Workbook's Financial Documents** (4)
  - draw each document on its own tab: the Forecast with its four charts, the Funding Request, the Financial Plan with its Stress Test
  - choose the Forecast's period and years with radios inside the funnel in the title row, never pickers on the sheet
  - opens on the document a link names
  - are where a Glossary place with a document leads: the Financial Documents, on that document's tab

### src/framework/engine/

#### BusinessDocumentImages.test.ts (10)

- **the brand's pictures in the Business Documents** (7)
  - the Plan and the Forecast carry the logo on their covers
  - the Appendix's brand guide shows the logo and icon, then the images with their words
  - nothing at all where no pictures were uploaded
  - the PDF draws the logo on the cover and at every page's head, and the figures whole
  - the PDF opens with a contents list: every numbered section, each a link to its heading
  - Markdown carries a small picture as a data URL, and names a large one instead
  - only a data URL of an image is ever written
- **pictures made ready to print** (3)
  - an SVG goes in drawn as a PNG, and a picture that will not load is left out
  - an SVG is drawn in its own shape, read from its viewBox or its size
  - a logo that will not load leaves the cover and page heads without one

#### BusinessDocuments.test.ts (15)

- **business documents** (4)
  - the plan exports alone with the appendix switched off, and with the Financial Documents after its own sections with it on
  - the canvas fills all nine blocks
  - the plan has every section, answered
  - the financial forecast adds up, month by month and by year
- **the Quillfield example is complete** (4)
  - system 1 (identity) has nothing missing
  - system 2 (brand) has nothing missing
  - system 3 (business) has nothing missing
  - system 4 (strategy) has nothing missing
- **the optional answers in the documents** (5)
  - the founders' profiles fill Management; with none, the part with nothing to say is left out
  - Skills and Cover: a skill whose activities have no one on their Team is not covered yet; none at all is not covered
  - every achievement reaches the plan, and untyped skills come last, as written
  - a Legal Entity's roles and experience saved before the Founders Profile reach the plan unopened
  - the Identity System's export: the Legal Entity's owners, then each founder's profile
- **the industry outlook in the documents** (2)
  - the plan's Market Analysis gives each segment's market size and outlook, or leaves the part out
  - the Business System's export carries it

#### countedOfferingsDocuments.test.ts (5)

- **Lumen & Loom Studio** (2)
  - switched off, Handwoven Throws is in no document
  - switched off, Needle Weaving Workshops is in no document
- **Quillfield Automation** (3)
  - switched off, AI Workflow Audit is in no document
  - switched off, Automation Build is in no document
  - switched off, Automation Care Retainer is in no document

#### ReviewItems.test.ts (26)

- **the Review page's items** (22)
  - the stock runs out, so the second look says so (Lumen weaving nothing after the opening until September 2025); Lumen as typed makes more than its sales take, its weaving filling the opening hours (Questions 19 s4.35); Quillfield has none (Questions 19 s4.34)
  - lists the figures in force for the Organisation's country and state, each with its Source, shown once each in the Total review (Research 25 s6, R5)
  - Lumen, fully answered, is ready: nothing still open or missing
  - Quillfield, fully answered, is ready: nothing still open or missing
  - a saved marketplace the rules no longer offer is one second look (K1, 2026-12-23)
  - a saved answer over its limit stays and is one second look, a name written under Other counting as one (I10, 2026-12-19)
  - a Positioning answer over the stage's limit stays and is one second look, at Positioning
  - a direct competitor selling a Type none of the Segment's Offerings has is one second look, at its card
  - keeping in touch takes three ticks, and a fourth is one second look; Differentiation takes the stage's limit
  - a System not started is one item, with the way to it
  - a card with information missing is one item, naming the card and what it lacks
  - an empty Mission is said where it is drawn, Purpose, and keeps its saved key in Definition (Questions 9)
  - no item asks of the Vision's future
  - an Ambassador with text and no character chosen is said at its Aesthetics (BA1, Questions 11, section 5)
  - no founder named is said on Definition, where Founders & Ownership is drawn, and opens that page (2026-11-09)
  - income tax, asked on Costs, Funding & Position, is said as itself
  - with several founders, an activity nobody is responsible for is open
  - an activity whose Responsible tick is off is not open: no responsible by choice
  - an Offering with no Type is open; with a Type and no answer to what one sale is (O25), that is open (the Offering cards plan, 2026-12-22)
  - where the maker sends, a maker that takes longer to deliver than customers are told is one second look
  - a second named Segment with no Offering and no competitor of its own is open; one with either is not (phase 5f)
  - lists nothing the Foundation never asks for
- **Review across the whole app** (2)
  - lists a System beyond the Foundation once it holds an answer, under its Capability
  - leaves out a System never answered
- **what the Positioning tile still lacks (the Review's open item)** (2)
  - says every question of an empty tile, the audience and the category only once a relationship is chosen
  - asks the audience and the category of each relationship chosen, and nothing of a complete tile

### src/framework/engine/businessDocuments/

#### documentsAsTyped.test.ts (22)

- **the documents print what the app holds** (5)
  - Lumen & Loom Studio: typed names keep their capitals
  - Quillfield Automation: typed names keep their capitals
  - Lumen & Loom Studio: each Offering's price as typed is in every row that prices it
  - Quillfield Automation: each Offering's price as typed is in every row that prices it
  - the check finds a changed name and a hidden price (it is not run on nothing)
- **each figure says what it counts** (17)
  - the contingency fund's months to its target: a number within the plan, what it holds by the plan's end past it (never "75 months" in a 36-month plan)
  - Lumen & Loom Studio: the runs-out line and the Stress Test each say which funding they count, and no heading is numbered twice
  - Quillfield Automation: the runs-out line and the Stress Test each say which funding they count, and no heading is numbered twice
  - the cash to raise before the opening and the Establishment need say why they differ (Lumen: all bought before the opening, £14,602 both, its £46 of costs paid ahead included; with its stools bought on the opening day, £14,590 with them)
  - the plan says what is ready at the opening and the starting inventory at cost (Lumen: 18 throws ready on 1 April and a 19th on 3 April, its weaving filling the opening hours, £4,297; Quillfield has none) (the opening stock plan, C4; Questions 19 s4.25)
  - the Appendix shows the logo, the icon and each brand image once
  - Lumen & Loom Studio: Expected Sales is a table of each Offering's sales, price and revenue a month, the same figures as Each Offering's Economics
  - Quillfield Automation: Expected Sales is a table of each Offering's sales, price and revenue a month, the same figures as Each Offering's Economics
  - the Executive Summary opens with the problem: each Segment's challenges, as typed on its Profiles
  - the Funding Request gives each use of funds its share, and the milestones the money reaches (Lumen)
  - Marketing and Sales names the channels by kind; each channel in full is in the Appendix (Lumen)
  - the Canvas keeps a few short items a block: channels and partners by kind, the founders' pay as one cost (Lumen)
  - the Business Plan's Financial Documents part opens with the key figures, the same as the Funding Request's (Lumen)
  - the Funding Request says what funders check, and the documents a lender also asks for (Questions 20 s21, the funding doc s9)
  - the One-Page Summary tells the plan's story in its own words and figures: problem, offer, competition, milestones, team, figures, the ask (Questions 20 s26)
  - the Market Analysis gives each Segment answer under a short name, a rating in words: never the app's question, never "4 of 5" (Questions 20 s9)
  - the Business Plan answers what Start Up Loans' template asks: insurance and its cost, each objective's term, a back-up plan in words (Questions 20 s9)

#### financialCardsAgree.test.ts (3)

- **the financial cards count what the forecast counts** (3)
  - Lumen: the Stress Test's As planned is the plan's own break even and lowest cash
  - Lumen: the Funding Need's months before any funding arrives are the forecast's net change in cash
  - Quillfield: the cyber insurance paid a year ahead before the opening is a prepaid expense, and the gap is the forecast's shortfall and the contingency

### src/framework/engine/export/

#### ExportRenderers.test.ts (14)

- **exporting the Foundation capability** (7)
  - System 1 (identity) has no empty page
  - System 2 (brand) has no empty page
  - System 3 (business) has no empty page
  - System 4 (strategy) has no empty page
  - the custom pages carry their answers
  - with the Global Settings, as the app exports it, the Business System's Total Funding Need is the documents' own (the opening stock plan, X2)
  - the Funding Need table uses an em dash, not "n/a", for a $0 need's When
- **the Legal Entity's address, one box of lines** (3)
  - a saved Address 2, City and Postcode are read as the Address's next lines, and exported as its parts
  - an address with no second line is kept as it was
  - a sentence reads the City back from the address's lines, only where it can be told
- **a Partnership / Provider's Responsible in the export** (2)
  - is the one founder of a one-founder organisation when nobody is chosen; a choice is kept; several founders leave it empty until chosen
  - is empty when the Responsible tick is off, even for a one-founder organisation
- **Lumen & Loom Studio: Page 5's export** (1)
  - gives the break-even and the exhaustion month the page gives
- **Quillfield Automation: Page 5's export** (1)
  - gives the break-even and the exhaustion month the page gives

### src/pages/

#### ExportFlow.test.tsx (5)

- **ExportFlow** (5)
  - draws nothing while closed
  - lists the empty answers under their page, and Cancel and Continue do their part
  - waits for a Capability name and a format before it exports
  - writes the Markdown on Export and closes
  - starts the Operations picker again from All Processes each time the dialog opens

#### Review.test.tsx (4)

- **opening Review** (2)
  - opens from the header Workbook on its Review tab and stays; pressing the Workbook again there does nothing
  - returns, on Escape and on Back, to where it was opened from
- **Review across Organisations** (2)
  - shows only the open Organisation, open, with no heading of its name: the header says it (owner, 2026-11-05 and 2026-11-09)
  - says a count once: a group's count that repeats the Organisation's is left out, and the Capability's sub-head shows only where a group spans several

## Workbook, Calendar & tools: every test

Everything round the Systems: the Workbook and its Taskbook, the Calendar, Notes, Search, Settings, the Menu, the header, the Organisations page, the System pages, the tour and the Beta questions.

### src/components/calendar/

#### CalendarAlone.test.tsx (8)

- **the Calendar opened from the Menu, on the page it is pressed on** (8)
  - draws nothing until it is asked for, then a side panel as the Notes panel: its title on top with the closing arrow, no handles (owner, 2026-11-22)
  - closes on Escape, and the key goes no further: the page never takes it as Back (the Notes panel's own Escape, useEscapeCloses)
  - stays open on a press outside it, as the Notes panel does
  - holds "+ Add note" under every chosen day: a note dated that day opens in the day itself, and goes again when it closes empty (owner, 2026-12-06 and 2026-12-07)
  - opens on today, and the week starts on Monday unless Sunday is chosen (Research 21 C1, C2)
  - moves the chosen day with the arrow keys, and names each day in full (Research 21 C6)
  - shows the month before or after when a finger swipes sideways on the month, not when it moves down (Research 21 C8)
  - gives each Organisation on Your Calendar its own colour: the six cool action hues, then the six warm, round again past twelve (Research 21 C7)

### src/components/menu/

#### FocusModeButton.test.tsx (4)

- **focus mode** (4)
  - turns on from Focus in the Menu, and off from the one Exit focus button
  - is remembered on this device until exited, and only an interview page takes it
  - still works when storage cannot be written
  - hides the rails, the Help, the progress line and the header's own tools, keeps the page at its regular width, with no transition

#### SearchDialog.test.tsx (7)

- **the search dialog** (5)
  - is a dialog with one box, focused, whose results are one listbox in groups
  - opens a page with Enter, the first result chosen until the arrows move
  - opens a field, focused in its card, and an answer, in the box that holds it
  - opens a Glossary term on the Workbook page's Glossary, found by its other words too, and Back returns here
  - closes on Escape without opening anything, and says when nothing matches
- **the search, from the Tools menu or Ctrl+K** (1)
  - opens on Search in the Menu or on Ctrl+K / Cmd+K, and gives the focus back when it closes
- **the search box's look** (1)
  - is a cell of the app: the shared cell look and the one ring, with the floating card's edge and shadow round the dialog

#### ToolsMenu.test.tsx (15)

- **the Menu (layout rules, section 6, "The Menu")** (4)
  - holds Search, Notes, Calendar, Focus, Settings and Appearance, each with its symbol and no title; Focus on an interview page only
  - holds Appearance alone where no Organisation is open
  - opens Appearance's reading modes in the same card on the pointer, a press and the keyboard, and closes it with the left arrow or Escape
  - opens each tool and closes: Search's dialog, the Notes' panel, Focus, Settings and the Calendar on the page it is pressed on
- **the Menu's Appearance: the reading modes** (7)
  - offers Light, Sepia, Dark and Auto, Auto by default
  - sets data-theme and remembers each: Light, Sepia, Dark and Auto
  - starts from the remembered choice
  - under Auto, follows the system's light or dark; once Light or Sepia is chosen, it does not
  - follows a choice made in another window
  - closes on a click elsewhere or Escape, choosing nothing
  - falls back to Auto when storage cannot be read, and still switches
- **the pre-paint theme script** (4)
  - is loaded by index.html before the app
  - applies a stored Light, Sepia or Dark whatever the system says
  - follows the system's light or dark for Auto, nothing stored, or anything else
  - falls back to Auto when storage throws

### src/components/notepad/

#### linkDetail.test.ts (3)

- **a Notepad link chip's number and name** (3)
  - numbers a field by its System, page and section, and names it by its label, never its value
  - names a whole card by its section, and a section by its title
  - goes deeper inside a card list: each card's place as it is numbered, from what is saved now

#### Notepad.test.tsx (23)

- **the notepad** (4)
  - belongs to the person, not to an Organisation: kept under its own key, newest first
  - links a place once, finds the notes that link to a field, and forgets a removed link or note
  - says when a link no longer leads anywhere
  - names places by "#": Systems, pages and sections
- **the notepad on the page** (6)
  - opens from Notes in the Menu, with the count, and closes on Escape
  - deletes a note at once and offers it back, where it was, with its id, text and links
  - links a picked field without editing it, and outlines the field as in your notes
  - on a touch screen ends the picking with the banner's Cancel, linking nothing
  - shows a noted field's notes on hover and focus, and marks them and the field each way while the Notepad is open
  - makes a link of what a picked element holds
- **a dated note** (3)
  - shows when it was recorded, automatically, and its Date tick places it on a day of the Calendar
  - has a name on its title line, an optional Time once it has a day, and keeps its name, day and time after a reload (owner, 2026-12-07 11:26 UTC+2)
  - writes a moment as the app writes dates and the hour
- **notes by Organisation** (2)
  - belong to the Organisation they were written in; the open one's first, directly, with no heading (its name is the header's), the others folded with their counts, General last
  - reads an older note as belonging to its first link's Organisation
- **a field in your notes, pointed at** (1)
  - draws its stroke inside the box, and outside it (the glow kept) while hovered, focused or its note is hovered
- **what can be clicked in the Notepad** (1)
  - gives a note and a chip a field's hover, "Link a field" the app's one underline, a chip's × the app's one ×, and a note the app's one ×
- **the Notepad panel** (4)
  - slides in over the page (no reduced-motion slide), from the header to the foot of the window, with a shadow off its left edge
  - steps aside while picking on a phone held upright, where it covers the page (Design 2, "Linking"); a wider window keeps it
  - stays open when the page is clicked (fields are linked by clicking them)
  - holds the person's own notes, not the card notes (owner, 2026-11-09: the Card Notes are the Workbook page's)
- **an empty note (owner, 2026-11-09: "empty notes should be removed")** (1)
  - goes when it is left, when the panel closes and when the notes are read; a note with text, a link or a date stays
- **the Workbook's Card Notes funnel (owner, 2026-12-12: "Add an All tick box")** (1)
  - is headed by All, ticked at first; a page ticked shows that page alone; All brings every page back

#### notepadPlaces.test.ts (3)

- **a page said in words** (2)
  - names the Business System's joined pages from either of their sections, each at its place among the rail's pages
  - names the Identity System's one page from any of its sections, as the Brand System's is named
- **a note linked before a title was renamed (owner, 2026-12-24 01:18 UTC+2)** (1)
  - reads the old title's words in the key as the new, so the link still opens its field

### src/components/shell/

#### AppHeader.test.tsx (3)

- **The header's two links** (3)
  - the TILES logo and word open the Organisations (the Landing page)
  - the Organisation's name opens its Foundation page
  - on the Landing page the TILES link says it is the current page, and there is no Organisation link

#### BetaPopups.test.tsx (2)

- **the Beta pop-ups' Notes** (2)
  - are not in Before you start
  - are not in a System's pop-up

#### confirmationFocus.test.ts (3)

- **an open confirmation** (3)
  - takes the focus, keeps Tab going round its buttons, and gives the focus back when it closes
  - keeps the button that asked for the focus first
  - leaves Tab alone while no confirmation is open

#### iosFocusZoom.test.ts (2)

- **no zoom when a cell is tapped on iOS** (2)
  - knows an iPhone, and an iPad that says it is a Mac, from a Mac and an Android phone
  - adds maximum-scale=1 on iOS only, once, and leaves Android's pinch alone

#### SaveStatus.test.tsx (3)

- **The header's saved signal** (3)
  - is shown only while an Organisation is open
  - says Saving… while a save is pending, then ✓ Saved, politely announced
  - names the reason when a save failed, in the warning style, with what to do in its tooltip

#### staleChunk.test.tsx (7)

- **a part of the app from an older release (a tab opened before a new release)** (7)
  - is told by the browsers' words for a lazily loaded part that could not be fetched
  - reloads with the app's Reload first, then straight from the server, then shows the screen (no reload loop)
  - fetches the failed part afresh on the second try: a page kept under the part's name is replaced by the part
  - never lets go of the offline files while offline
  - waits for a reload already under way: a second part failing in the same page reloads nothing more
  - shows no error screen for it, even when two parts fail together; a failure after both tries shows the screen
  - leaves any other error to the error screen

#### strayKeyFocus.test.ts (2)

- **no focus ring from a lone Shift or Print Screen (Design 2 s6)** (2)
  - gives a pressed control its focus back without the ring after Shift or Print Screen
  - leaves the ring to the keyboard, and a text box alone

#### tourPointer.test.ts (12)

- **the tour card's arrow (Interface 11 s8: its 12px arrow points at the part)** (12)
  - laptop, Menu's Search: level with the part's centre where it can be, on a straight edge, in one colour
  - laptop, Menu's Notes: level with the part's centre where it can be, on a straight edge, in one colour
  - laptop, Menu's Calendar: level with the part's centre where it can be, on a straight edge, in one colour
  - laptop, Menu's Appearance: level with the part's centre where it can be, on a straight edge, in one colour
  - laptop, the header's Menu: level with the part's centre where it can be, on a straight edge, in one colour
  - laptop, the header's Workbook, near the window's edge: level with the part's centre where it can be, on a straight edge, in one colour
  - laptop, the Systems beside the title band's edge: level with the part's centre where it can be, on a straight edge, in one colour
  - laptop, a part low on the screen: level with the part's centre where it can be, on a straight edge, in one colour
  - phone, under a Menu option: level with the part's centre where it can be, on a straight edge, in one colour
  - phone, over a part low down: level with the part's centre where it can be, on a straight edge, in one colour
  - phone, a part at its very left: level with the part's centre where it can be, on a straight edge, in one colour
  - the owner's case: the Menu's Search, its card held under the header, has the arrow on the title band at Search's centre

#### UndoToast.test.tsx (8)

- **the undo toast** (5)
  - says what was removed, politely, with an Undo button that undoes it
  - goes after ten seconds, the removal final; the time stops while it is hovered
  - stops too while it holds the focus
  - undoes on Ctrl+Z (or ⌘Z) while it shows, but not inside a text field
  - shows one offer at a time: a new removal replaces it, and the last is final
- **offering to undo a removal on a page** (3)
  - offers it only for a marked removal of something written, and puts it back into the page as it is then
  - offers nothing for an empty row removed
  - marks every × named Remove on the page, and Delete on a movable box

### src/components/systems/

#### InterviewProgress.test.tsx (1)

- **the progress line** (1)
  - is hidden for now by ONE switch (SHOW_PROGRESS_LINE), which draws nothing, not even a gap

#### systemContents.test.ts (2)

- **what a System's tile lists (owner, 2026-11-23 17:28 UTC+2)** (2)
  - lists the pages of a System of several pages, the chapters of one page, the master tiles of one chapter
  - leaves the System's own word off a line, and shows an abbreviation with its full words as the tooltip

### src/components/workbook/

#### Taskbook.test.tsx (27)

- **the Taskbook** (27)
  - arranges the organisation's work on one Plan: sections by frequency, empty ones hidden, then Leave and the Opening Hours
  - opens an activity into a person's rows, and a lowered Total Hrs leaves the rest on a row directly below
  - keeps the people's tasks as One-off Activity cards on their dates
  - reads the people where their rows always were: the founders' own card values
  - shows the Opening Hours, folded at first, with the shop-hours law in its "i"
  - counts a Daily routine on every open day, and a Completed routine up to the day it Ended on
  - places a weekly routine's hours on its weekdays, a monthly one on its key day, and the workshop each Saturday with both founders, Maya for its 5 hours and Oliver for 2 of them (owner, 2026-12-31)
  - opens without writing while it draws, so the header's saved signal is never updated mid-draw
  - writes each passed day into the Log once, so a later change to the plan never rewrites it
  - shows the Log's records to edit, and each placed day on the Calendar
  - keeps the example's edited records and writes the other days around them
  - shows the organisation on a linear timeline: a row a person, zoomed by Week, Month, Quarter or Year, moved by the arrows, any period by From and To
  - draws Daily to Annually as a typical day, week or month, never a date (owner, 2026-12-20)
  - lists a person's Leave by kind, numbered under it, each row's days and the year's total; earlier years are the Log's
  - lays Lumen's Handmade Chelsea on the fair's own days each year: set-up and the Wednesday preview, one founder a day, and on the Saturday Maya teaches the workshop and then clears while Oliver runs the stand (the sales plan's fair days, 2026-12-28; owner, 2026-12-31)
  - lays nothing of Quillfield's past the 17:30 closing in its first two years: the monthly bookkeeping on the first Friday and the social media on the third, the lightest days (the sales plan's Taskbook check, 2026-12-28)
  - orders the activities from the least Hrs by default, and by Most, A to Z or Z to A from the funnel (owner, 2026-12-21)
  - shows each section by team member from the funnel, each one carrying their activities (owner, 2026-12-27 00:39 UTC+2)
  - keeps one break for the owners in Weekly, Optional by its tick, each open weekday with its own times (owner, 2026-12-27 00:10 UTC+2)
  - lets the owners remove one weekday's break and add it back (owner, 2026-12-27: "Add delete to the break at least to the owners")
  - gives each Staff card its break, never under the law's least, and a Usual Start kept inside the law's window (owner, 2026-12-27 01:45 UTC+2)
  - opens an activity by its folded arrow once, puts its team side by side, and names the Responsible without placing their Hrs
  - keeps partners and suppliers out of the Taskbook: their card holds their Hrs and cost (owner, 2026-12-21)
  - adds a Special Day as one row: closed (unticked, no hours) until ticked, then its hours beside its date, no Closed word (owner, 2026-12-21: "Closed - no point!")
  - lists each public holiday with its date, closed and without hours until ticked, then open with the usual hours
  - shows Events & one-time over the days booked, an event of several days a column a day (owner, 2026-12-21: "Events could be more that one day")
  - lists a one-off in its own row only, not again under its day, its untimed Hrs on the grid unrounded (owner, 2026-12-22: "The set up is very weird")

### src/data/

#### betaQuestionnaire.test.ts (9)

- **the Beta questionnaire, version 2** (9)
  - is version 2
  - numbers the 27 questions 1 to 27 in order, each with a code of its own
  - asks 6 at the beginning, 4, 1, 5 and 2 for the Systems, and 9 at the end
  - gives every question its i, every choice its options, every rating its two ends
  - requires every question but the permission to contact
  - asks B2.1 after a planning app, E8 after an app, a template or an adviser, and E9 unless the plan is for a course
  - rates only the documents and tools opened, and leaves out a group with none
  - counts an answer only when it fits its question
  - sets E9's range by the Organisation's currency, US dollars for any other

#### deviceWords.test.ts (3)

- **words that fit the device** (3)
  - reads Click as Tap on a touch screen, and keeps it with a pointer
  - shows no shortcut, key, hover or click in the Handbook on a touch screen
  - keeps the keyboard shortcuts with a mouse or a trackpad

#### edition.test.ts (3)

- **the edition (Records 2, 5.7)** (3)
  - shows every capability in the full app
  - shows the Foundation capability alone, Systems 1 to 4, in the Foundation edition
  - keeps every System in the data list, so saved answers of any System stay readable

#### glossaryPlaces.test.tsx (26)

- **the Glossary's places** (26)
  - segment → 3.1 a Segment's Description is on its page
  - profile → 3.1 a Segment's Profiles is on its page
  - competitor → 3.1 a Segment's Competitors is on its page
  - offering → 3.1 a Segment's Offerings is on its page
  - offering → 3.4 Revenue Streams is on its page
  - value-proposition → 3.1 a Segment's Value Proposition is on its page
  - positioning → 1.1 Core Market Positioning is on its page
  - positioning-statement → 1.1 Core Market Positioning is on its page
  - business-stage → 1.1 Core Market Positioning is on its page
  - opening-date → 1.1 the Organisation, Opening Date is on its page
  - b2c-b2b → 1.1 Core Market Positioning, Seller & Buyer Relationship is on its page
  - buyer-end-user → 1.1 Core Market Positioning, Seller & Buyer Relationship is on its page
  - direct-buyer → 1.1 Core Market Positioning, Seller & Buyer Relationship is on its page
  - proxy-buyer → 1.1 Core Market Positioning, Seller & Buyer Relationship is on its page
  - dual-intent-buyer → 1.1 Core Market Positioning, Seller & Buyer Relationship is on its page
  - differentiation → 3.1 a Segment's Competitors, Differentiation is on its page
  - outcome → 1.1 Core Market Positioning is on its page
  - capacity-utilisation → 3.3 Capacity & Delivery is on its page
  - conversion-rate → 3.2 a Segment's Customer Channels is on its page
  - referral → 3.2 a Segment's Customer Channels is on its page
  - repeat-rate → 3.2 a Segment's Customer Relationship is on its page
  - customer-lifetime → 3.2 a Segment's Customer Relationship is on its page
  - loan-repayment → 3.5 Funding, Sources, a loan is on its page
  - simple-interest → 3.5 Funding, Sources, a loan is on its page
  - vat-registration → 1.3 Registrations, VAT is on its page
  - sic-code → 1.1 the Organisation, Activities is on its page

### src/framework/engine/capability/

#### taskbookPlan.test.ts (15)

- **the organisation planner** (15)
  - stands Daily work on every open day untimed, and keeps Weekly work waiting until arranged
  - reads a placing saved before the slots as slots, timed
  - splits a row's Hrs into its Times, spread over the day from its Start
  - never takes a time twice: the next work starts when the earlier ends, and splits around what is taken
  - follows the row's choice at closing time
  - lays no work of a change before its activity starts
  - removes the work of a holiday and of leave, moves nothing, and flags due work
  - lets a later section change earlier work, never the other way round, and says when the work above changed since
  - moves a change's work to its new date, earlier or later, also when the day it leaves lies past the plan's last day
  - gives staff the country's breaks inside the working day
  - lays the Taskbook's break for everyone at its time, at least the law's length for a member of staff, and none on a day whose work ends before it (2026-12-27)
  - reads the law's break for each place and its least length for the day's Hrs (Research 27 s5)
  - puts the Hrs taken off a row in a row directly below
  - places a Production card's Unit in its own lane with the section's Hrs, any time of day, and flags a run another card pushes (P4, 2026-12-20)
  - changes one person's session on one date from Events & one-time: "0" takes them off it, other Hrs replace theirs (owner, 2026-12-31)

#### tasks.test.ts (2)

- **tasks** (2)
  - keeps each saved task's words, Due day and Done tick
  - makes a founder's and a Staff card's tasks One-off Activity cards, once, and drops the list

#### timelineWindow.test.ts (3)

- **the Taskbook timeline's window** (2)
  - shows a day's week, month, quarter or year, and steps by one of them
  - draws a column a day up to 100 days, else a column a week
- **windowLabel** (1)
  - names the window between the arrows

### src/framework/engine/

#### GlobalSettings.test.ts (27)

- **the starting values** (2)
  - hold the cost model's examples and leave a country's or the user's own figure empty
  - an Organisation that never saved any has them
- **reading what was saved** (7)
  - keeps exactly what was saved: a cleared figure stays cleared, a removed channel stays removed
  - adds the app stores' rows once to a table of version 5, a removed row of another channel staying removed (2026-12-22)
  - adds the new marketplaces' rows once to a table of version 6, one row for each country (K1, 2026-12-23)
  - adds ClassBento's booking system once to a table of version 7, so a booking through the founder's own link takes its own rate (owner, 2026-12-31)
  - cleans a figure to digits and one point
  - is idempotent
  - keeps only the useful life of the known asset groups
- **the readers** (2)
  - takes the country's low-value limit while no capitalisation limit is typed: US 2,500, CA 500, NZ 1,000, none in GB, IE or AU (P6, 2026-12-20)
  - give the useful life of a group, the capitalisation limit and the reserve
- **the channel fee data** (6)
  - gives a table saved at version 2 the rows checked on 2026-11-17, keeps a row the founder changed, and adds the new providers in the data's order
  - gives a table saved at version 3 the marketplace rows checked again on 2026-12-14, and keeps a row the founder changed
  - never offers a provider where it does not sell
  - holds a row for every listed provider and marketplace in each of the six countries
  - migrates a saved table: its rows become the UK's, and the rows it lacks are added once
  - shows only the country's rows that the answers name; a row made by hand that no channel names leaves (owner, 2026-11-15 16:37)
- **a subchannel named by the user, and the reset of the Channel Fee Table** (2)
  - lists each subchannel of a paying category named by the user, once; a listed one, a blank one or one not yet named is not
  - the reset gives back the country's rows from the app's data and keeps the rows the user made and other countries' rows
- **the country a browser suggests** (3)
  - is the region of the language
  - falls back to the time zone where the language names no region of the six
  - suggests nothing for any other country
- **an app fee's note in an "i" beside its name (owner, 2026-12-28 10:58 UTC+2: "Place the notes in i next to the related part")** (3)
  - lists what a Cardiff potter's Etsy rate covers one point each, then the page and the day it was checked
  - shows a row the founder made, a Leeds bakery's own courier, as its typed note
  - gives a saved app row today's note on every load, so its Reset compares only the rates
- **each country's own asset lives (owner, 2026-12-28 11:24 UTC+2, "C - Go on")** (2)
  - gives a Brisbane bakery's oven the ATO's life, and a Dublin printer's van the IRS lives as a guide, said in the "i"
  - takes a table saved with the old Texas lives as untyped, once, and keeps a life typed after that

#### Search.test.ts (7)

- **search: the index** (2)
  - compares without case or accents
  - takes every text a person wrote from an answer, with the cards it is in, innermost first, and no codes or ids
- **search: finding** (5)
  - finds in three groups, pages before fields before answers
  - ranks an exact match first, then a start, then a word start, then the rest; then the app's order
  - needs every word, in any order, and ignores case and accents
  - keeps each group short
  - shows a short piece of an answer around what it found, the words marked

### src/pages/

#### Conversation.test.tsx (18)

- **Conversation Escape** (3)
  - closes the Strategy confirmation and stays on the page
  - offers Focus on the Business System's pages only, and Escape still goes Back
  - goes Back to the current System's capability after a cross-System jump
- **Conversation records the last place worked** (9)
  - records the System and page once the interview shows, and the card a field is focused in
  - has no Sections rail on a page of tiles; the tile carries the column
  - draws Founders & Ownership and Registrations & Expenses on Definition, each saved in the Legal Entity's answer as before (owner, 2026-11-09 and 2026-11-20)
  - draws Purpose as three pair tiles, Mission & Vision saved in Definition under its own keys (Questions 9)
  - turns the page with the arrows above the rails and with ← / →, no further back than the first page
  - keeps the page while typing: ← in a box of the Identity System's one page stays there
  - lists the pages alone on the Pages rail, and opens a System never opened at its first page
  - opens the interview itself, at the page, when continued
  - opens the Identity System's one page when continued at the Legal Entity
- **What a System does: the title's drop-down (owner, 2026-12-02 10:27 UTC+2, in place of the Introduction page)** (3)
  - opens at the page, titled with the System's name, with no Introduction and no Start Interview
  - opens what the System does from the 'i' beside its name (owner, 2026-12-03): its guiding question, then its purpose and its parts, the parts in bold, as bullets
  - closes it with Escape, staying on the page, and with a press outside it
- **3. Infrastructure & Capability: each title's guidance is its 'i'** (1)
  - has no Hide Help button: each column title has its own 'i' (owner, 2026-12-03), the guidance closed to begin with
- **The Business System's waiting pages** (2)
  - a new Organisation's page 1 lists list A, each with Go there
  - page 3 waits for the Legal Form and a founder while page 1 opens

#### GlobalSettings.test.tsx (13)

- **opening Global Settings** (1)
  - opens from the header button, and returns to where it was opened from on Escape
- **the Global Settings screen** (7)
  - shows the starting values and lists the figures of the cost model
  - saves a figure at once, kept to what a number box takes
  - keeps the contingency rates: 10% for the startup fund and 4% for the operational one to begin with
  - lists only the groups that hold an asset
  - draws the Channel Fee Table's rows from the channels alone: no row while no channel names one, no add and no x (owner, 2026-11-15 16:37)
  - has no table-wide Reset: a row puts back its own value from beside its name (owner, 2026-12-01 18:55 UTC+2)
  - is kept for the Organisation it belongs to
- **the Business stages of the Global Settings** (3)
  - lists the four stages with their durations, Planning worked out (no box), Launching and Managing in months, Growing in years, and the defaults to start with
  - takes whole numbers only, keeps them, and resets a stage from beside its name
  - highlights the stage the business is in today, from the Opening Date, and says the rest in the "i" of the title
- **what Search finds in Settings (Research 22, S6)** (2)
  - every setting Search lists has its row or section on the page
  - opens at the row a result names, its box focused

#### Landing.test.tsx (9)

- **Landing import of an Organisation file** (2)
  - says plainly that a file from a newer version cannot be imported
  - imports a version 1 file as before
- **Landing reload** (2)
  - offers Reload beside Add, Import and Export, which reloads the app view and keeps the data
  - refreshes the saved examples from the current example files, and no other Organisation
- **Landing header Workbook** (1)
  - shows the Handbook in the header's place of the Workbook, and it opens the Handbook (owner, 2026-11-22)
- **Landing user name** (1)
  - has no label above the box: the words inside it say what is asked and why, and name it for a screen reader
- **Landing storage warning** (1)
  - asks for an Export when the browser will not keep the data, and says nothing when it will
- **Landing welcome (Interface 11, section 3)** (2)
  - holds the Terms in one tick, and Continue works once it is ticked
  - opens no pop-up when the name is first typed

#### SystemSelection.test.tsx (8)

- **SystemSelection: the Capabilities as tiles** (3)
  - is titled Capabilities, with a tile for each Capability listing its Systems
  - opens a Capability's page of its Systems, its description in the title's 'i' (owner, 2026-12-03), the arrow keys turn its pages, and a System opens at once
  - reopens the Capability's page that Back from a System passes, and Escape returns to the Capabilities
- **SystemSelection continue where you left off** (3)
  - offers one line back to the last place worked, and opens it there
  - is hidden when nothing has been worked on
  - is hidden when the place no longer exists
- **SystemSelection: the Business System waits for Identity** (2)
  - draws the Business tile waiting, names what to answer, and a press opens page 1
  - opens as before once Identity holds the minimum

#### Workbook.test.tsx (18)

- **the Glossary** (5)
  - lists the app's terms and yours, each kind in its own colour, A to Z
  - shows either kind, or both, through the funnel, All first (owner, 2026-12-12)
  - has ONE funnel: All, the kinds of term, then the letter ranges
  - cites an app term in the Harvard style, and the citation opens its full reference
  - shows the References under the letter ranges ticked in their funnel, All first (owner, 2026-12-12)
- **the References' letter ranges** (4)
  - cut today's 27 references into A–I (15) and K–Z (12)
  - make three ranges of 45 references, about 15 each, from A to Z
  - never split one letter between two ranges
  - returns on Escape to where it was opened from
- **the Glossary's titles** (1)
  - carry an i with what the page is and how to read it, at most three points of 160 characters
- **the Workbook, a whole page (owner, 2026-11-09)** (8)
  - opens from the header's Workbook on the Business Documents, the tabs in a report's order, the Card Notes last (owner, 2026-11-10)
  - opens the Handbook from the Landing page: the App Guide, Specs & Limitations, Future Features, the app's Glossary and the References (owner, 2026-11-22)
  - leaves the Notes tool as it was: opening the Workbook does not close its side panel
  - has no Organisation funnel on one Organisation's review (the header's Workbook)
  - is drawn as a dialog of the app: the title over its rule, the sections in one framed panel with arrows and a tab of bullets (owner, 2026-11-09)
  - lists the app's terms alone in the Handbook's Glossary (owner, 2026-11-22: "Glossary App only")
  - lists the open Organisation's terms alone, with no Organisation in the funnel, inside an Organisation
  - keeps the old addresses: /glossary, /review and /documents open the Workbook on their section

### src/services/

#### AppInstallService.test.ts (6)

- **AppInstallService** (6)
  - offers Install once the browser fires its install prompt, and opens the browser's dialog
  - looks for a new version when the app comes back to the screen, and every hour while it stays open
  - reloads the page when no new version waits
  - reloads anyway when the waiting version does not take over in time (it was replaced by a newer one)
  - keeps the fonts for offline use as woff2 only, not their older .woff copies (Research 12, s4)
  - leaves the industry code lists out of the install and stores each the first time it is read (Research 12, s4)

#### BetaQuestionnaireService.test.ts (16)

- **the Beta questionnaire's parts** (11)
  - keeps every download open outside the Beta, and in it opens them once the end is saved
  - saves a part only once its required answers are given, and asks for the email once contact is allowed
  - makes each part due once, and lists the unsaved ones as waiting
  - makes a System due when it is completed, and says once when all four are
  - makes the end due when the first document opened is closed
  - sends each part with the device's number, once the consent is given, and keeps it waiting offline
  - keeps a part waiting until the consent is given
  - counts as sent only with the receiver's receipt
  - opens the downloads once the end is saved, offline too
  - starts again for a questionnaire of another version
  - names the tool a press opened
- **the Beta questionnaire's receiver** (5)
  - keeps a part with its device number and replies with its receipt, the email only with its permission
  - still keeps a version 1 questionnaire
  - refuses what is not a questionnaire, and waits while the database is not set up
  - keeps nothing without the consent to use the answers
  - asks for the human check once its secret is set

#### GlossaryService.test.ts (3)

- **the Glossary's terms** (2)
  - reads your terms from the saved answers: the named cards, with their kind
  - gives every app term a meaning and cites only registered sources
- **the app's terms that have appeared** (1)
  - lists an app term once one of its pages holds an answer, and every term with no Organisation

#### TermsService.test.ts (3)

- **TermsService (the Terms of Use, agreed once on a device)** (3)
  - asks the web and store version until the founder agrees, then never again for the same Terms
  - asks again when the Terms change
  - never asks in the owner's full app

#### TurnstileService.test.ts (3)

- **the human check** (3)
  - makes no check where the build has no site key
  - asks Cloudflare for a fresh token as the answers go, and leaves no widget behind
  - keeps the answers waiting when the check does not pass

#### WelcomeService.test.ts (3)

- **WelcomeService (the invitation, the tours and the first-time hints, each once on a device: Interface 11)** (3)
  - shows each in the web and store version until seen, then never again
  - shows a tour again once forgotten (the Handbook's Show the tour again)
  - never shows in the owner's full app

## Saving & examples: every test

Saving and loading an Organisation, bringing old answers up to date, undoing a removal, and the two example businesses, page by page.

### src/data/examples/

#### examplesFollowAppOptions.test.ts (4)

- **the examples follow the app's options** (4)
  - lumen-and-loom-studio.json records only the journey stages a channel's category usually takes
  - quillfield-automation-llc.json records only the journey stages a channel's category usually takes
  - lumen-and-loom-studio.json files every Offering resource card in a group of its category
  - quillfield-automation-llc.json files every Offering resource card in a group of its category

#### examplesPlaceEveryCard.test.ts (2)

- **the examples place every running card** (2)
  - lumen-and-loom-studio.json places all the Hrs of each running routine card
  - quillfield-automation-llc.json places all the Hrs of each running routine card

#### examplesSituationFollowsDraft.test.ts (2)

- **an example's Current Situation that follows its draft** (2)
  - lumen-and-loom-studio.json holds the draft's words, written from its answers and Global Settings
  - quillfield-automation-llc.json holds the draft's words, written from its answers and Global Settings

### src/framework/engine/

#### answerReaders.test.ts (10)

- **the Profile's starts from the Segment's work answers** (4)
  - starts D3 from the work schedule, and from being retired
  - starts E3 at the price for students, and C1 at a smartphone on the road
  - orders D1 by the buying role (A5): a user tries it, the decider asks for a quote
  - writes a Profile's persona line, from the parts answered
- **the Offering's readers** (2)
  - puts Local delivery first in O20 for customers working at home
  - says the Support promise from the Segment's reply time, none with No set time
- **the Competitors' readers** (3)
  - opens the customers beyond a narrower competitor's reach (K2)
  - adds the crowded market's line to K10's i at 4 or 5
  - lays K1 to K10 side by side, a column per competitor, rows with an answer only
- **the Strategy SWOT's starts** (1)
  - shows a quadrant's starts until the founder edits it

#### autoFilled.test.ts (3)

- **P1: a source's Basis draft** (1)
  - drafts the Basis from the source's own working
- **P9: an Objective's drafts** (1)
  - names an Objective from each open item and each uncovered skill
- **K15 and P7: what competitors charge** (1)
  - keeps From and To as typed, drops an old Not known yet, and spans the Segment's competitors

#### BusinessUnlock.test.ts (10)

- **Business System unlock (U1)** (10)
  - 1. both examples open every page
  - 2. a new Organisation waits for everything, Positioning said once
  - 3. B2C Direct needs the buyer's life stage and category
  - 4. B2B needs a scale, not a life stage
  - 5. both models need a category for each
  - 6. a B2C Proxy buyer needs the relationship and the end user's life stage
  - 7. a B2B Dual-Intent buyer needs the relationship only
  - 8. pages 2 and 3 wait for the Legal Form and a named founder; page 1 does not
  - 9. an Activity named without a code counts; an empty first row does not
  - 10. the waiting line names each need in order

#### CapabilityMigration.test.ts (17)

- **the data model (F2)** (3)
  - nine resource categories; 21 groups in Infrastructure (Founders & Owners is the Founders tile) and 26 in the Offering, with the partner and supplier groups
  - activity groups by place: Pre-Operational and Operational in Infrastructure; Production, Marketing and Sales & Customer in the Offering
  - a new partner has a group (none yet) and a new resource a quantity of 1
- **an answer saved before the nine categories is moved into them (F3)** (8)
  - each earlier kind is filed in its group (F1)
  - a group the user made is the category's 'No group' (or its one group), its name written into the description of its cards
  - statuses: Provided is Rent on the Workspace and Partners & Suppliers elsewhere; Costs on the Workspace is Buy; Needs Activity is Activity
  - Needs Investigation outside the people cards is cleared, said in the description, and its activity stays (without its link)
  - partners and providers are Suppliers: the old Partners in Business Services (Infrastructure) or Contractors & Advisers (Offering), the old Providers and a category the user made with no group
  - Offering resources are not sorted by the old model: they wait in 'No category' (no category, no group), channel-made ones included
  - activities: Operational stays; the other earlier categories are 'No category' in Infrastructure, with the old one named
  - reading it again moves nothing; an answer that carries the version is read as it is
- **frequencies and quantity (F4)** (6)
  - the nine frequencies: Quarterly, % of Rev and Every two years (Questions 10, decision 2) added, Weekly for a Staff card's pay (Questions 19 s4.27); Per order and Other gone
  - Per order is Per unit with the unit 'order'; Other is cleared and its words kept in the description
  - an asset purchase moves from One-time to Per unit (its quantity kept); a bought space, a lease and other groups stay as they are
  - a Per unit purchase is multiplied by its quantity; any other Per unit price is not
  - a Qty is a whole number, with decimals only for an hour, a metre, a litre or kWh
  - the cost model counts an asset purchase as a one-time cost of Qty times the price, and a Per unit order cost per order

#### RemovalPatch.test.ts (6)

- **undoing a removal** (6)
  - puts a removed card back at its place, with its id and all its data
  - puts back what referred to it, and keeps edits made elsewhere since
  - does not overwrite a value changed since, nor put a card back twice
  - puts back a line of a list without ids at its position
  - puts back an optional text emptied
  - counts only what a person wrote as content: an empty row is not worth an undo

#### RetiredCodes.test.ts (3)

- **answers saved under retired codes load** (3)
  - the Competitor's K6 (attract) and K11 read under today's numbers; the Offering's retired O1 is read into today's answers
  - DV5's Constraints text is still read as what can hold up delivery
  - a stray key on a revenue stream (never saved as RV2) is ignored

#### ValueIds.test.ts (4)

- **the Values gain ids** (4)
  - loads an old save unchanged, with ids made from each line's words only, the same on every read and wherever the line stands
  - keeps each unchanged line's id through an edit, its text exactly as written
  - tells two lines of the same words apart by a suffix only
  - reads no Values as none

### src/framework/engine/answers/

#### dynamicSources.test.ts (4)

- **a Dynamic Field reading Revenue & Pricing** (3)
  - lists each Revenue Stream by its Offering's name, once, in order
  - skips a stream whose Offering is not chosen yet
  - gives nothing for another name or another page
- **a page's name** (1)
  - leaves out the period placeholder

#### EffectiveAnswers.test.ts (25)

- **a field set saves that field only** (1)
  - takes the field, its ratings and its Other from the answers shown, and nothing else
- **the Profile's starts follow the Segment until the field is set** (1)
  - starts the worry about price from a low household income, and follows a change of income while E3 is not set
- **the Offering's starts follow their sources until the field is set** (1)
  - starts O4 from the Differentiation, and an answer to what one sale is (O25) freezes nothing
- **O4 keeps the order ticked (Questions 16, O4: the first ticked is the main benefit)** (1)
  - keeps the ticks already there in their place and puts a new one last
- **the readers read the answers as the card shows them** (1)
  - raises a starting worry the Offerings leave open, before it is ever saved
- **the Differentiation and the end user's outcome start from the Positioning answer saved before, per Segment** (5)
  - starts each Segment's Differentiation (K14) and its end user's outcome (End user, 9) from the old answers, within the stage's limit
  - lets a value saved in the new place win, even one cleared
  - asks the end user's outcome only where the Segment has an end user
  - starts O4 from the Segment's own Differentiation (the old one where none is saved), then from the buyer's outcome saved before
  - gives the documents and the exports the Segment's answers with the starts (settledSegmentAnswers), worded under the Segment
- **the later pages' starts follow the Offering's O25, O28, O30 and O15 (the Offering cards plan, 2026-12-22)** (5)
  - maps one sale (O25) and how often they buy (O28, O28f) to Customers Buy, Delivered and Charged
  - maps when they pay (O30) to the Payment Timing: in stages is Milestones on a charge paid once, and no start on a recurring one
  - starts Calendar Time from O15's band for an Offering delivered per unit only
  - finds an Offering by its id in any Segment, and gives nothing for an id not on Page 1
  - reads an answer saved before under O3 and O3t as today's (offeringTypeRead)
- **an Offering without a physical item (Questions 2, 11.7)** (1)
  - is a Service or a Digital product; an Offering with no Type may have one
- **a start unticked to none stays none (owner, 2026-11-18: starts follow their source until edited)** (4)
  - keeps the Segment's Who decides, and an Offering's How do you take payments?, empty through a reload and a change of their source
  - keeps a Profile's D1 and D3, and an Offering's O20, empty through a reload and a change of their source
  - keeps K6 empty once its starts are unticked, through the settle and a change of K5
  - keeps DV12 unticked to none on the saved card
- **B1: Calendar Time starts from O15 less the sending** (1)
  - takes the sending weeks off O15's upper end, a week at least
- **3.4, 3.7, 3.9: O15 and O20 start from the answers above them** (2)
  - starts O20 with one way from the Segment's reach
  - keeps O15 from how they get it: a download at once, a product made before the order and sent abroad in weeks
- **a revenue stream's Per starts from the Offering's terms and form** (1)
  - says what one sale is, as Lumen's own streams say it
- **sameTask: one answer per draw** (1)
  - answers the same objects with the first result until the work in hand ends, then works it out anew

### src/pages/

#### examplePages.lumen.test.tsx (19)

- **Lumen & Loom Studio** (18)
  - Identity System › 1. Definition
  - Identity System › 2. Purpose
  - Identity System › 3. Legal Entity
  - Identity System › 4. Founders Profile
  - Brand System › 1. Ambassador
  - Brand System › 2. Style
  - Business System › 1. Foundation
  - Business System › 2. Customer Engagement
  - Business System › 3. Infrastructure & Capability
  - Business System › 4. Revenue & Pricing MM/YY - MM/YY
  - Business System › 5. Costs, Funding & Position MM/YY - MM/YY
  - Strategy System › 1. Situation & Direction
  - Strategy System › 2. Goals & Objectives MM/YY - MM/YY
  - Strategy System › 3. Roadmap MM/YY - MM/YY
  - Operations System › 1. Handbook
  - Operations System › 2. Process Library
  - Operations System › 3. Operational Log
  - Operations System › 4. Roles & Responsibilities
- **the Financials page** (1)
  - draws one chapter of Master Tiles that ask, each after what it reads, the Survival Budget last for a UK plan with a loan (Questions 20, sections 14 and 18)

#### examplePages.quillfield.test.tsx (18)

- **Quillfield Automation** (18)
  - Identity System › 1. Definition
  - Identity System › 2. Purpose
  - Identity System › 3. Legal Entity
  - Identity System › 4. Founders Profile
  - Brand System › 1. Ambassador
  - Brand System › 2. Style
  - Business System › 1. Foundation
  - Business System › 2. Customer Engagement
  - Business System › 3. Infrastructure & Capability
  - Business System › 4. Revenue & Pricing MM/YY - MM/YY
  - Business System › 5. Costs, Funding & Position MM/YY - MM/YY
  - Strategy System › 1. Situation & Direction
  - Strategy System › 2. Goals & Objectives MM/YY - MM/YY
  - Strategy System › 3. Roadmap MM/YY - MM/YY
  - Operations System › 1. Handbook
  - Operations System › 2. Process Library
  - Operations System › 3. Operational Log
  - Operations System › 4. Roles & Responsibilities

### src/services/

#### cardServices.test.ts (3)

- **the card notes** (2)
  - **the card notes** (1)
    - gathers the Notes text of every card on a page, whatever the list it is in
  - **the Brand's card notes** (1)
    - names a colour, a typeface and an image by the id their card is opened by
- **the card record** (1)
  - **the record time of a card** (1)
    - is set the first time it is asked for, kept in the organisation's document, and does not change

#### countReceiver.test.ts (3)

- **the usage counts' receiver** (3)
  - keeps only totals: two openings make one row with 2, and no address
  - refuses other sites, unknown events, extra free text and identifiers
  - deletes totals older than 24 months

#### countReport.test.ts (4)

- **the usage counts' report** (4)
  - opens only with the key, and not at all before the key is set
  - reads weeks from Monday to Sunday
  - gives the share of a week's new devices back in week 2
  - joins groups of fewer than 5 as Other

#### ExampleOrganizations.test.ts (2)

- **the example Organisations** (2)
  - names each example file by its own id and name
  - knows an example by its id, or a copy by its name, and the founder's own Organisation as none

#### examples.test.ts (47)

- **the examples are complete** (8)
  - **the example Lumen & Loom Studio** (1)
    - leaves nothing in the Review
  - **the example Quillfield Automation LLC** (1)
    - leaves nothing in the Review
  - **the example Lumen & Loom Studio's key dates** (1)
    - has the plan's start, the opening and the ends of the stage windows, in time order
  - **the example Quillfield Automation LLC's key dates** (1)
    - has the plan's start, the opening and the ends of the stage windows, in time order
  - **the example Lumen & Loom Studio on the Calendar** (1)
    - marks the key dates, the opening among them, as one kind of date
  - **the example Quillfield Automation LLC on the Calendar** (1)
    - marks the key dates, the opening among them, as one kind of date
  - **the example Lumen & Loom Studio's channels** (1)
    - names every subchannel and answers every channel its answers suggest
  - **the example Quillfield Automation LLC's channels** (1)
    - names every subchannel and answers every channel its answers suggest
- **the examples match the code that reads them** (20)
  - **the example Lumen & Loom Studio** (10)
    - keeps 1.3 Legal Entity as the app reads it
    - keeps 1.4 Founders Profile as the app reads it
    - keeps 2.2 Brand Style as the app reads it
    - keeps 3.1 Business Foundation as the app reads it
    - keeps 3.2 Customer Engagement as the app reads it
    - keeps 3.3 Infrastructure & Capability as the app reads it
    - keeps 3.4 Revenue & Pricing as the app reads it
    - keeps 3.5 Costs, Funding & Position as the app reads it
    - keeps 4.1 Situation & Direction as the app reads it
    - keeps 4.2 Goals & Objectives as the app reads it
  - **the example Quillfield Automation LLC** (10)
    - keeps 1.3 Legal Entity as the app reads it
    - keeps 1.4 Founders Profile as the app reads it
    - keeps 2.2 Brand Style as the app reads it
    - keeps 3.1 Business Foundation as the app reads it
    - keeps 3.2 Customer Engagement as the app reads it
    - keeps 3.3 Infrastructure & Capability as the app reads it
    - keeps 3.4 Revenue & Pricing as the app reads it
    - keeps 3.5 Costs, Funding & Position as the app reads it
    - keeps 4.1 Situation & Direction as the app reads it
    - keeps 4.2 Goals & Objectives as the app reads it
- **the examples in the browser** (3)
  - **Reload refreshes the saved examples** (3)
    - replaces the copy that has the example's id, keeping its name and creation time
    - replaces an imported copy too (a new id, the example's name)
    - brings back no example that is not among the saved ones
- **the examples answer the Segment's questions** (16)
  - **the example Lumen & Loom Studio** (7)
    - keeps its Positioning answers at the manage stage
    - keeps its Positioning answers at the grow stage
    - answers every question asked of London Homemakers, and nothing else
    - answers the Profile The Considered Nester with answers that stand against its Segment
    - answers the Profile The Hands-On Hobby Learner with answers that stand against its Segment
    - keeps the notes of The Considered Nester to what its choices do not say
    - keeps the notes of The Hands-On Hobby Learner to what its choices do not say
  - **the example Quillfield Automation LLC** (9)
    - keeps its Positioning answers at the plan stage
    - keeps its Positioning answers at the launch stage
    - keeps its Positioning answers at the manage stage
    - keeps its Positioning answers at the grow stage
    - answers every question asked of NYC Service Firms, and nothing else
    - answers the Profile The Busy Ops Manager with answers that stand against its Segment
    - answers the Profile The Agency Founder with answers that stand against its Segment
    - keeps the notes of The Busy Ops Manager to what its choices do not say
    - keeps the notes of The Agency Founder to what its choices do not say

#### IndexedDbStorage.test.ts (4)

- **the Organizations in IndexedDB** (4)
  - reads what was written, at once and after the app starts again
  - moves an earlier version's Organizations in from localStorage, and leaves the theme and the notes there
  - adds an Organization seeded in localStorage later to the ones already kept, by id
  - keeps the store's debounce and saved signal: saving, then saved once IndexedDB has it

#### LocalOrganizationStore.test.ts (8)

- **LocalOrganizationStore** (8)
  - collapses a burst of writes into one, after the debounce, while reads see the latest at once
  - writes everything pending at once on flush
  - flushes when the page is hidden or left
  - reports saving, then saved, to subscribers
  - surfaces a full store as an error, keeps the edit, and recovers on the next successful write
  - names any other failed write as unavailable storage
  - never resurrects a removed document from a pending write
  - parses a saved Organisation once, and again only when the stored text changes

#### olderAnswers.test.ts (25)

- **an income tax rate saved in the Global Settings** (3)
  - **moving a Global Settings income tax rate into Page 4** (3)
    - gives a plan with no basis the rate, and takes it out of the Global Settings, once
    - keeps a plan's own basis, and makes a plan answer where there was none
    - changes nothing where no rate was saved
- **the two Financial pages saved in the old order** (3)
  - **the two Financial pages change places** (3)
    - moves an old save's two answers whole, each to the other's Section, and keeps the reader on the same page
    - runs once: a save already in the new order is left as it is
    - moves a page answered alone, and an organisation with no Business answers only takes the flag
- **an Offering removed before the Business System is saved** (2)
  - **saving the Business System after an Offering is removed** (2)
    - unticks it on every card that pointed at it, and nowhere else
    - changes nothing when no Offering was removed
- **the Segment starts saved before they followed their source** (1)
  - **the Segment's copied starts** (1)
    - takes out each copy equal to its start, keeps a changed one and every other answer, once
- **the Segments made from the Identity answers** (5)
  - **the Segments the app made** (5)
    - marks the first Segment, and the second where Positioning chose both people and businesses, once
    - marks only the first where Positioning chose one kind of customer
    - reads "both", as the Legal Entity's reader does
    - runs once: a Segment moved or removed afterwards keeps what it is, by its id
    - keeps the mark through the reader; a new Segment the user adds has none, the one a Foundation always has is the app's
- **an Offering's help, reply time and keeping in touch saved before 2026-12-17** (3)
  - gives the Segment the fastest reply, every keep-in-touch tick and the help as ways to reach it, and takes them off the Offerings
  - keeps a Segment's own answer, and Only when they get in touch only where nothing else is ticked
  - runs once, and adds the help's types to each Offering's relationship unless the founder removed them
- **a notepad saved before a field was renamed** (1)
  - leads its links to the fields as they are now
- **an Offering's What comes with it? saved before 2026-12-17** (2)
  - adds the ticks, None left out, as one line at the end of the Notes, and takes O17 off
  - runs once per Organisation
- **the Segment's shops moved to each Offering's Which shops sell it? (Questions 16, O40; owner's go 2026-12-24 14:53 UTC+2)** (1)
  - reads the two shop options as In a shop, starts each Offering without an answer from the own shop and the shops ticked, and takes 7b off the Segment
- **How do you take payments? moved from the Segment to each Offering (Questions 16, O38; owner, 2026-12-23 23:22 UTC+2)** (2)
  - starts each Offering without one from the Segment's ticks, Invoice read as Invoice or purchase order and Bank transfer, and takes it off the Segment
  - runs once per Organisation
- **the Mission's and the Vision's choices moved into their text questions (Questions 9, section 9; 2026-12-23)** (2)
  - writes PB10 to PB12 into PB14 to PB16 and PB7 with PB8 into PB18, then drops the choices
  - keeps a question already answered

#### OrganizationService.test.ts (7)

- **Organisation format version** (6)
  - reads a document without a version as version 1, and a stamped one as its own
  - writes version 3 into every saved document
  - reads a version 1 document, and saves it back as version 3
  - exports version 3, also for a document last saved as version 1
  - imports version 1, 2 and 3 files, saving all as version 3
  - refuses a file from a newer format with a clear error, and adds nothing
- **The last place worked** (1)
  - is stored with the organisation, and saved only when it changes

#### ProgressService.test.ts (5)

- **Continue where you left off** (5)
  - goes back to the last page while it is not yet defined
  - moves on to the System's first page not defined once the last page is
  - offers the next Foundation System, in order, once this one is defined
  - shows nothing once every Foundation page is defined
  - shows nothing when nothing has been worked on, or the place is gone

#### UsageCounts.device.test.ts (4)

- **the usage counts on a device** (4)
  - send only the listed fields, after the first press, with the store's source
  - count a document exported in the founder's own Organisation, never in an example
  - stop when the Settings switch is turned off
  - ask first on an Irish time zone, and count only after Yes

#### UsageCountService.test.ts (10)

- **the five scenarios of the proposal** (5)
  - Aoife, Galway: asked first; No counts nothing; Yes counts her phone opening and stops at Business
  - Marcus, Leeds: installed on a laptop, opens weekly for 6 weeks: one install, 6 openings, back in week 5
  - Priya, Ontario: a Microsoft Store start address carries its source
  - Tama, Tauranga: the iPhone install counts at the first Home Screen opening; offline counts nothing
  - Jess and Dan, Austin: each device counts once a day, so three devices, not two people
- **what never counts** (4)
  - the owner's device after ?owner, for good
  - a page nobody acts on (bots, previews of links)
  - preview copies, the full build and the desktop app
  - the two examples
- **the screen group sent** (1)
  - follows Design 2, s4

## Shared screen parts: every test

The parts every page is built from: tiles, dialogs, floating cards and links, cards, fields, rails, the shared controls, card dates and statuses, and the shared hooks.

### src/components/controls/

#### backWord.test.ts (2)

- **fitBackWord** (2)
  - shows the arrow alone where the word would cross the edge, and the word where it fits
  - decides again only when what it depends on moves: drawn again in the same place, the Back is left alone

#### CardTitleRow.test.tsx (2)

- **a card's title row places its x itself (owner, 2026-12-07)** (2)
  - draws the x last, after every part of the title, and none without onRemove
  - pushes the x to the right end of the line, on the title's middle (card-title-row.css)

#### HoursCell.test.tsx (6)

- **the Time cell, hh:mm (owner, 2026-12-21)** (6)
  - shows the kept hours as hours and minutes, the hours of at least 2 digits
  - takes digits and one colon before at most 2 digits of minutes; whole hours only, no more than the field's most
  - keeps the length in hours; minutes over 59 go into the hours; never past the most
  - takes the most hours of its period and the width step they need
  - rolls minutes over 59 into the hours once it is left, and a point on a phone's keypad stands for the colon
  - is not a login field and takes its width step from its most hours

#### keys.test.tsx (5)

- **the shortcut keys (Interface 7, section 5)** (5)
  - says Ctrl on Windows and ⌘ on an Apple device
  - answers to Ctrl or ⌘ with the key, and to no other modifier
  - says a key in a tooltip as 'or press'
  - gives a control with words of its own a tip for the key it answers to
  - gives no tip where the words already show the key

#### NumberCell.test.tsx (7)

- **NumberCell** (7)
  - is not a login field: autocomplete off and every password manager's opt-out (Design 2 s6, "Cells are not login fields")
  - groups a figure of four digits or more at rest, and leaves smaller figures and words alone
  - shows what was typed while it has the focus, and the grouped figure once typing ends
  - takes the commas out of a figure typed with them
  - takes its width step from its field, shows 2 decimals and rounds what was typed (owner, 2026-12-08)
  - is the square box for a count of months or years
  - takes a row's count of 4 digits in the XS cell of every percent

#### RatingScale.test.tsx (9)

- **RatingScale** (4)
  - draws five rounds, low to high, in one named radio group with their words
  - chooses a round, moves to another, and clears when the chosen round is pressed again
  - chooses from the keyboard: Space on a focused round
  - cannot be changed while disabled
- **RatingScaleGroup** (3)
  - says the end words once for all rows and gives each row its own group
  - selectable: a ticked row shows its rating, unticking hides and clears it, and the tick works from the keyboard
  - shows what a row carries under it
- **Boxes written again only when they change (useQuietInput)** (2)
  - leaves a tick box and the rounds untouched when the page draws again with the same values, and still calls the newest handler
  - writes a box again when what it shows changes

#### TextField.test.tsx (3)

- **TextField: the letters show at once, the page follows** (3)
  - hands every change on in order, and the page draws the words
  - shows a value the page sends that it did not send (an undo), and goes back to the page's value where the page did not take a change
  - leaves the box's inner text alone while typing, so the page is not restyled at every key

#### TitleTooltips.test.tsx (10)

- **TitleTooltips** (10)
  - shows a title in the app's tooltip and keeps the name of an icon with no text
  - describes, and does not rename, an element that has words of its own
  - shows nothing for what is not a pressed control, and nothing for a control that only repeats its own words
  - raises no tip from a finger's focus however late it comes, and takes a tip away on a scroll (owner, 2026-12-03 11:00)
  - says the name of an icon that has no title
  - gives no second tip to a control that draws its own, and shows one tip at a time (owner, 2026-11-14 12:40)
  - has no tip for a control whose pop-up window is open, and takes the tip away when the window opens
  - has no tip for a dropdown cell, whose value is on it
  - gives a Back button that shows only its arrow (its word hidden in a narrow window) a tooltip
  - says the whole title of a tile whose title is cut short by an ellipsis, and nothing for one that fits

#### Tooltip.test.tsx (2)

- **tipPlace** (2)
  - stands above its control, on its left edge, whatever stands there
  - stands under its control only where there is no room above

### src/components/interview/cards/

#### BusinessCardFields.test.tsx (13)

- **the business card** (4)
  - **BusinessCard summary** (2)
    - shows the summary only while folded
    - puts the summary on its own row under the name
  - **BusinessCard name** (2)
    - shows the name as text while folded and as a box once open
    - names an unnamed folded card by its kind
- **the missing scope** (4)
  - **a card's fields show what it lacks exactly when its tile flashes** (4)
    - shows what a card lacks, its Name included, once it is not a card just made
    - is quiet while the card is a card just made and still open, and speaks when it is closed
    - names a field for every thing a card can lack (the field it flashes in)
    - has a field for every name the completeness rules give
- **an optional field** (5)
  - **an optional field opened by its tick box** (5)
    - shows only its tick box and label until ticked, then the field, focused
    - loads ticked when it already has content
    - closes straight away when empty
    - clears its text at once as it is unticked, marked as a removal the page can undo
    - keeps nothing hidden, so the documents have nothing hidden to print

#### CardNameInput.test.tsx (4)

- **CardNameInput** (4)
  - asks the name in a one-line textarea under its label
  - does not add a line on Enter
  - turns a pasted line break into a space
  - grows to fit a name that wraps

#### CardNumber.test.tsx (3)

- **CardNumber** (3)
  - is just the number in a list whose title names its cards
  - says the kind in a list that nests kinds
  - stands the number alone in the list-number column, the kind after it

#### cardOrder.test.ts (4)

- **the one card order: fields, the Description, the tick-box link lists, then the card's state ticks last** (4)
  - puts each Offering's Capability card's Linked to after its Description, last
  - puts a completed Activity's End date (its state, the one field it keeps) at the very end, after its Description and its links
  - puts a Legal Entity expense's Linked registration before its Description (the card structure's order)
  - keeps a funding source's Linked Funding Need last, under its optional texts

#### cardSummary.test.ts (2)

- **summaryText** (2)
  - joins the non-empty parts with a middle dot
  - is empty when nothing is filled in

#### SumSteps.test.tsx (2)

- **SumSteps (Interface 9 s5, a sum reads in words; Design 2 s16, "Reading for everyone")** (2)
  - reads the figure it starts from, one step a line in words with no sign, then one result last, and one sentence under it
  - draws a shortfall in the risk ink

### src/components/interview/fields/

#### DateCellInput.test.ts (5)

- **maskDateText** (4)
  - puts a slash after each full part
  - keeps the slashes when they are taken out
  - pads one figure when a slash is typed after it
  - leaves out letters, extra slashes and extra figures
- **maskDateText without padding** (1)
  - keeps a short part short so the next figure joins it

#### DynamicTable.test.tsx (5)

- **DynamicTable, as it behaves today** (5)
  - draws a heading for each column and a cell for each column of each row
  - writes what is typed into its row and column
  - adds a row after the one whose + is pressed
  - moves a row down and up
  - deletes a row, and clears the last one rather than removing it

#### fieldMarks.test.tsx (5)

- **every field knows its key** (3)
  - from its page, its section, its card and its label, marked on its holder
  - tells an answer from what is none of the person's answers
  - is not recorded outside a page
- **every control has a key, whatever draws it** (1)
  - marks controls no label component reaches, and cards, from where they sit and what they are called
- **a field's key, by its id** (1)
  - stays the same when the field's label is renamed, so a link to it keeps working

#### FoldAllToggle.test.tsx (5)

- **FoldAllToggle** (5)
  - is hidden for fewer than two items
  - expands then collapses the whole group
  - opens and closes the nested folds with the cards
  - offers Expand all while a nested fold is closed
  - is hidden for one card, whatever it holds

#### FoldList.test.ts (2)

- **hyphenKept** (2)
  - joins a hyphen to the letter after it
  - leaves a hyphen that does not stand between two letters

#### infoGroups.test.ts (4)

- **the order of an "i" (Interface 9, section 8)** (4)
  - reads each standard phrase into its group
  - keeps each group's points in their written order, the groups in theirs
  - puts a Watch out after the instructions and before the references
  - finds the key values: money, shares, figures with units, marked words

#### InfoNote.test.tsx (15)

- **InfoNote** (15)
  - renders a Formula point and a source link
  - draws the groups in their order, a hairline between two, key values bold (owner, 2026-12-15)
  - draws one Watch out after the instructions, kept with the references beyond the three points
  - draws a source's words before its citation, and the forms & guides as links kept past the three points (Interface 9 s8)
  - draws a place by its name as a link that opens it, after its bold title, and plain words outside the router (the bookkeeping proposal, change 5)
  - never draws a number before a colon as a name: a rating's point is no step of a list (owner, 2026-12-23)
  - draws an option's name before its colon bold
  - opens the reference in the Handbook from its citation
  - never links a source whose domain is not accepted
  - glues the i to the last word of its label
  - keeps a label's i before its colon (owner, 2026-12-15)
  - leaves a label without a note as plain text
  - opens inside a locked card's disabled fieldset, by tap and by key (owner, 2026-12-03)
  - draws a warning as a red "!" that opens its note as an "i" does (owner, 2026-12-14)
  - lays a law's figure out by date, one value a row with whom it is for first, each line its own (Interface 9 s8.9; owner, 2026-12-27)

#### InterviewInput.test.tsx (5)

- **InterviewInput autoGrow** (5)
  - sizes the textarea to its content on mount
  - follows the content as the value changes
  - refits when its width changes
  - leaves the height alone with autoGrow off
  - grows by default

#### ListStatic.test.tsx (2)

- **ListStatic** (2)
  - is an ordered list, one item a line, in order
  - puts a line's badge at the end of the same line, after its text

#### NumberedListInput.test.tsx (7)

- **NumberedListInput's origins: where each line came from** (5)
  - keeps every line where it was while one is typed into
  - marks a line opened by Enter as new, and moves the ones under it down
  - drops a line removed by Backspace, and moves the ones under it up
  - follows a line dragged to another place
  - draws each line's own end and placeholder where asked, and only the first placeholder where not
- **NumberedListInput's press area (Design 2 s6; owner, 2026-12-28)** (2)
  - gives a press on the box's ground to the nearest line's words
  - leaves a press on a line's number to the number (it drags the line)

#### numberInput.test.ts (16)

- **limitedNumberText** (14)
  - keeps digits and one point within the limits
  - blocks letters
  - blocks a minus sign
  - blocks a second point
  - blocks going over the maximum
  - rounds more decimals than the field takes, typed or pasted; a whole number takes no point
  - rounds what was typed to the field's decimals, never more than 2 (owner, 2026-12-08: 39.258 turns into 39.26)
  - shows a decimal with exactly 2 digits and a whole number as it is (owner, 2026-12-08)
  - picks the width step from what the field allows (Design 7, VAR019; owner, 2026-12-08)
  - refuses pasted text the same way, whole
  - lets a value saved before the limits be deleted a character at a time
  - refuses anything else in place of a value saved before the limits
  - takes averages to two decimals for monthly counts and items per order
  - asks for the keypad that suits the box
- **limitedHexText** (2)
  - keeps a # and up to six hex characters
  - blocks anything else

#### OptionPicker.test.tsx (6)

- **one control-sizing rule for pickers** (3)
  - takes the smallest standard width that fits its widest option
  - says its step on the picker
  - defines the steps once and sizes by them, never a width of its own
- **one option is a record, not a dropdown (owner, 2026-11-14 14:21 and 14:26)** (2)
  - shows the one option read only and saves it; a second option makes a dropdown again
  - keeps a dropdown where none is an answer too (an optional link), and for an option that does something
- **a picker's options are never words of the page (Design 2 s6, "Cells are not login fields")** (1)
  - keeps every option out of its text, so a cell beside it never reads them as its label

#### PageArrow.test.tsx (2)

- **the page arrows** (2)
  - are named Previous page and Next page, drawn with their character as the fallback
  - let ← and → turn the page only where nothing else uses the arrows

#### PeriodCell.test.tsx (2)

- **the period cell (owner, 2026-12-21: "a single field, similar to the booking apps")** (2)
  - writes a period in few words
  - books the days with two presses: the first day, then the last, in either order

#### textLinks.test.ts (2)

- **the text links** (2)
  - are the same classes in the stylesheet and in the list the marquee reads
  - rest regular and plain and go bold and underlined under the pointer

#### useItemFolds.test.tsx (4)

- **useItemFolds** (4)
  - starts with every item closed
  - toggles one item and expands a new one
  - opens and closes a whole group
  - treats an empty group as not all open

### src/components/interview/rails/

#### BulletRail.test.tsx (11)

- **BulletRail** (11)
  - marks the active bullet as current
  - reports the chosen bullet
  - puts the bullet on the side nearest the card
  - puts its name above the bullets, once for assistive technology
  - holds its page arrow on a row of its own above the name, even with too few items to draw
  - stands each label's number in the list-number column, from 1. to 12.
  - shows what a click will open on hover and on keyboard focus alike
  - draws each page status as the bullet shape, and says it in the tooltip and the name
  - leaves a bullet without a status as it was
  - sizes its named tab to its longest name lit, bold and with the bold tracking (owner, 2026-11-19 22:47 UTC+2)
  - renders nothing for a single item

#### railItems.test.ts (15)

- **railId** (1)
  - slugs a label
- **pageRailItems** (1)
  - numbers each page and strips the Strategy period placeholder
- **pageIndexFromRailId** (1)
  - finds the section a page rail id names by its id, wherever it stands
- **sectionRailItems** (9)
  - uses the parts of a columns page
  - is empty for a stacked Multi-Part page
  - is empty for a tabbed Multi-Part page
  - omits unlabeled parts of a columns page
  - uses the fixed sub-sections of a bespoke page
  - lists Themes on the Goals and Roadmap pages
  - numbers the Legal Entity section's sections on their own
  - carries on a running count where the page does
  - is empty for pages without sub-sections
- **pickActiveRail** (3)
  - picks the last section whose top has passed the threshold
  - picks the first of several sections sharing a row
  - falls back to the first section before any has passed

#### useActiveRailSection.test.tsx (12)

- **useActiveRailSection** (10)
  - starts on the first section
  - follows the scroll position
  - follows the focused field
  - keeps the focused section on scroll while it is on screen
  - lets the scroll position win once the focused section is off screen
  - keeps a clicked bullet active through the scroll that follows
  - releases the pin on a user scroll
  - releases the pin when focus moves into another section
  - keeps the pin on a scroll key typed into a field
  - hands the bullet to the last visible section at the bottom of the page
- **scrollToRailSection** (2)
  - opens a folded section's toggle
  - scrolls the section under the header without focusing any field

### src/components/interview/

#### stickyFocus.test.ts (2)

- **a focused field is never hidden under the sticky title** (2)
  - scrolls a field reached under the band clear of it, 8px below
  - leaves a field that is already clear where it is

### src/components/interview/tiles/

#### AllLinks.test.tsx (3)

- **every link of every tile's list** (3)
  - opens the right card -- the item that was pressed, of the kind its tile holds -- under its tile's name; Back closes it and the focus is back on the item; a second press works
  - draws no list item under the + box of its tile
  - walks the page of a fresh organisation too: every tile without a link is plain, and nothing breaks

#### AllTiles.test.tsx (14)

- **where a tile belongs** (2)
  - an Offering resource is filed like Infrastructure's: its category and its group, 'No category' / 'No group' while it has none
  - a partner or supplier shows its type and its group; a Workspace card its group, Premises
- **completed activities** (1)
  - are hidden by default and shown with the Completed status filter
- **the table** (2)
  - writes the currency once, in the header of the Cost column, and the cost as a number
  - a cost in another currency says its own code in its cell
- **the tooltip of a circle** (1)
  - stands above the circle, as the app's tooltip, on pointing at it or focusing it; Escape closes it; the title is gone
- **the Offerings list of Belongs to (owner, 2026-11-13 16:12)** (1)
  - starts at All; an Offering ticked leaves All and shows its rows alone; All, or no Offering ticked, shows every row again
- **the Cost per Offering column of the Inventory (owner, 2026-11-14 09:31 and 13:54)** (1)
  - is a choice under Offering, shown with it, and gives each Offering's share of the cost as the card shares it, with the cost it comes to
- **an Offering chosen under Belongs to (owner, 2026-11-14 11:15)** (1)
  - lists only the chosen Offering, with its share, in the Offering and % columns
- **a share of revenue's Cost per Offering (owner, 2026-11-14 14:17 and 23:30)** (1)
  - is the rate on each Offering's revenue, a line each; with a revenue still to come, the rate and 'when sales are set'
- **a channel's share of revenue (owner, 2026-11-14 20:25)** (2)
  - is split by what each Offering sells through the expense's subchannels; one that sells nothing there has no line; with no source there, by the whole revenue
  - a fee is split by what is paid at its subchannels, a referral commission by its sources (owner, 2026-11-17 09:09, option (a))
- **a share of revenue's whole fee, as the forecast charges it (owner, 2026-11-16)** (1)
  - is the fee row's rate and its fixed fee on each order; a fixed fee in another currency is shown in it, left out, and said so
- **the Inventory's smart options (owner, 2026-11-14 20:08)** (1)
  - offers a journey stage only where, with the Offering chosen, a card is used at it; a ticked one stays

#### capabilityFloor.test.ts (24)

- **the floor** (14)
  - a row says where it belongs and what it is connected to
  - a Per unit price says its card's unit ("Per order", "Per piece"); one multiplied by a Qty stays a sale's "Per unit"
  - the Founders can be left out; a Workspace is a resource card, so it goes with the Resources
  - a row's place and type: a channel-toned row is the Offering's 'channel' type, and there is no Channel place
  - the categories of the channel type are those of the channel-made cards (and never the Founders)
  - the counts of the types add up to the tiles of a place
  - filters by place, status, payment frequency and cost range
  - a tile lists only its dates and its cost (no place, status or warranty; no labels, no arrows)
  - a card paid through a partner or supplier, with no cost of its own, says who in the cost's place; every other tile keeps its date and cost (owner, 2026-12-28)
  - a circle's links: an activity is seen from the card that chose it too, a Workspace card links its chosen activity and its supplier
  - an activity a partner performs is seen from the partner's side, and from the card that chose it
  - the Costs option isolates the tiles that have an expense; the cost order and range then apply to them
  - can be sorted by name and by cost
  - a cost reads as the Costs section counts it: times the quantity; a founder's pay and the Workspace's deposit are costs too
- **the Inventory's figures (owner, 2026-11-13 12:32: "it doesn't present accurate information")** (5)
  - a share of revenue is a percentage: no currency on its tile, last in a cost sort, in no range of money
  - the date orders put the cards by start date, a card with none last, then by name; the cards keep their own order (owner, 2026-11-22 09:59 UTC+2)
  - a cost in another currency says its code on its tile; a figure with pence keeps two decimals
  - the Status sort puts the rows with no status after those with one
  - a bought asset priced Per unit is one-time, as the Financial Foundation counts it
- **the Inventory's remaining calls (owner, 2026-11-13 16:50)** (2)
  - sorts the costs by frequency first -- one-time, yearly, monthly, per unit, a share of revenue --, then the amount, rows without a cost last
  - Resources holds the channel's resources
- **the Inventory's Journey Stages under Belongs to (owner, 2026-11-14 11:51)** (2)
  - All (no stage ticked) keeps every card of the place
  - a stage ticked keeps the channel cards used at it; two ticked keep either
- **the Inventory's columns stand where a row fills them (owner, 2026-11-14 13:54)** (1)
  - a column with nothing to show is not offered; one row filling it is enough

#### cardEndGround.test.ts (2)

- **a column's divider on any screen scale** (2)
  - is drawn by the card to its end when the border reports 1px
  - is drawn by the card to its end when the border reports 0.666667px

#### CardTile.test.tsx (1)

- **pageTileSide** (1)
  - measures the first master tile shown, not a hidden Segment's

#### FloatingCards.test.tsx (45)

- **the lists on the page tiles are real controls** (11)
  - makes each item a button of its own, the tile's own button still opening the section
  - opens THAT card alone, floating, when an item is pressed: Back closes it
  - opens a category's view in the Activities dialog when its name is pressed and it holds several cards
  - lets the floating card go when its x removes the card
  - has no Back button; the tiles area stays usable: a press on another tile replaces the card, a press on empty space closes only the card
  - closes a floating card with Escape (with the view under it) and with a click on the dimmed space (the card alone)
  - returns Back from a card to the view it came from, Escape from a card closes the card and the dialog under it, and the dialog's Back goes one level up
  - opens a founder's card alone, in the look and width of any card
  - opens the ONE card of a resource group alone, floating, when its name is pressed
  - opens a category's view in the section dialog when its name is pressed, and a group's view inside it when the group holds several cards
  - leaves Delivery's list as plain text, as it was
- **a Workspace card opens alone, like any resource card** (2)
  - floats the one card (the view it came from stays under it) when the Workspace category tile and its card tile are pressed; it is a plain resource card, not a form of its own
  - opens the same card from the Workspace item of the tile's list
- **the + box of a tile that takes new cards** (6)
  - is on the Resources, Activities and Partners & Suppliers tiles of Infrastructure and of Offering's Capability, and only there
  - adds a card of no category yet (Select) and opens it floating, its name focused; it waits in the No category tile till a Category is chosen
  - removes the card again when it is left completely blank, and keeps the + of an empty tile
  - gives each group tile of a resource category a + that makes a blank resource in THAT group and opens it floating, under the Resources name
  - takes the blank resource of a group's + away again when it is left blank, and leaves the group
  - adds a partner, a provider and a resource the same way
- **a resource's links to the cards it is connected with** (12)
  - shows, under the Status, one line per connected card (the activity it made, the partner or provider it uses); a click opens that card above/below this one
  - shows, on a provider's card, one line per resource that uses it; a click opens that resource with the card
  - gives a Partners & Suppliers card no Category row (its tile says Partner or Supplier): its Group comes first
  - gives an Activity card a Group under its name; changing it files the activity in that group (Infrastructure) or sets it (Offering), no Other… under its name; changing it files the activity in that category (Infrastructure) or sets it (Offering), no Other…
  - a resource that is Partners & Suppliers picks a Group (of those that connect to it) and then a Name from that group; changing the Group above clears the name
  - a resource at the status Activity shows, below its Status, the activity it chose with its category, and the link symbol that opens it
  - gives an Infrastructure resource a Category and a Group; moving it files the card there and it stays open
  - shows what a floated card lacks in the field itself: its Offerings ticks flash
  - shows what a floated Activity lacks in its fields: Timing and Team flash
  - flags an incomplete card: its tile glows (with what it lacks in its tooltip), its line in the page tile is red and first
  - passes an incomplete card up: its group tile, its category tile, its section tile and the Inventory tile glow and open with a red first line
  - offers, beside the providers, only the workspace type chosen on a Workspace card (none when none is chosen)
- **the Founders tile** (1)
  - lists the founders' names alone, with no rate of their responsibilities
- **no card is dragged: a card keeps its place, and so its number (owner, 2026-11-22 09:59 UTC+2; WCAG 2.5.7)** (2)
  - keeps the Activities in the order they were made, none draggable
  - does not make other lists draggable
- **the point a page tile scales from** (3)
  - is the corner, edge or centre its place in the group sets
  - moves toward the centre as far as it takes to keep the scaled tile inside a narrow card
  - never scales from a point outside the tile, even where the tile stands outside its room (the Inventory tile jumped under the pointer)
- **the stylesheet of the page tiles, the floating cards and the dialog ground** (4)
  - lifts a page tile on HOVER by its shadow and grows it 4%, inside the 12px gap -- it never grows over its neighbours (owner, 2026-11-23 18:32 and 2026-11-24 04:47 UTC+2) -- with no motion when reduced
  - underlines a list item under the pointer and the focus
  - floats every card, a founder's too, with a drop shadow, 494px wide: one width, set by the floating card alone
  - sets an Activity card's Performer and Responsible rows with their dropdowns next to the labels, 12px apart
- **the point a page tile scales from is set once while the pointer stays** (1)
  - is not measured again when a press moves the focus: the tile (already grown) would be taken for its size and slide from under the pointer
- **closing a card or a dialog returns to the default page** (3)
  - gives the opener back its focus WITHOUT a ring after Escape or Back, however it was opened
  - does the same for a tile opened into its dialog
  - lets no tile grow under a resting pointer after the close, until the pointer really moves

#### inventoryAndChannelTiles.test.tsx (20)

- **cards made from a Customer Channel** (4)
  - a card made from a template lives in its own category and group, in the channel's colour; only blank ones stay in the Channel tile
  - stand with the founder's own cards: no Channel tile and no channel colour (owner, 2026-12-19 14:12 UTC+2: "old channels cards in resources and suppliers")
  - open floating from their tile as the founder's own cards: the name is typed, and the Links line leads back to the channel
  - are not tiled in Infrastructure: a card linked from a channel stays where it is
- **Inventory: a tile's circle and the legend's circles never add up** (1)
  - shows the provider tile and its connected resources when its circle is pressed, even after a legend circle was pressed; the legend then clears the chip
- **the Inventory funnel menu** (4)
  - stands in three groups -- Show, Order, Table (the Table in the Table view only) -- with From / To only while Costs is ticked, and the tick Linked (owner, 2026-11-14 18:17)
  - orders its blocks Include, Sort, Belongs to, then Status / Linked / Costs, all three labelled blocks folded at first, each arrow right after its label
  - lays out the tick boxes on their label's centre line (no margin of their own)
  - spaces its rows with the rulebook's two tokens only: 12px between blocks and around labels, 6px between ticks, label and control
- **the Inventory table** (4)
  - maps a card to Section, Category, Group, Cost and Frequency, one line for one cost
  - gives every card one line: a Workspace's deposit and extras are rows of their own (owner, 2026-11-13 16:50)
  - fills a Legal Entity expense with the funnel's names -- Section Legal, Type Legal expense --, name, cost and frequency only
  - shows the eleven columns in order, the second cost's line dimmed with the name repeated, the links as bullets only (their text a tooltip)
- **the lines of channel-made cards** (1)
  - draws the line of a card a Customer Channel links to as the founder's own: no channel teal (the channels make only activity cards)
- **the Channel group** (2)
  - reads Channel in the Group column for a card of the Customer Channel (Section, Type and Category keep their values)
  - offers Channel as a Group under the category of the channel's cards, and narrows to them when ticked
- **the table mode: surface, columns, sizes** (4)
  - hides and shows the columns from the COLUMNS block (Name always shown), Status and Linked off while the Costs isolation is on
  - sizes the table's text in three steps of the type scale with the S / M / L toggle, 14px by default below 1900 wide
  - draws the table on an opaque calm surface per theme with a sticky heading, a band of the card's hue
  - keeps the fixed Name column on top and opaque in every row state, its heading fixed to the left too (owner, 2026-11-12 23:54)

#### openChannel.test.ts (2)

- **openChannelCard** (2)
  - opens the Segment's Channels & Journey dialog, then asks the category's tile for the channel's card
  - opens Customer Engagement on its page, Foundation & Engagement (the Business System's first section)

#### openField.test.tsx (6)

- **opening a field** (2)
  - opens the field's System at its page, with the field to focus
  - focuses and highlights the field once it is on the page
- **a link to a page's section that a tile holds (Design 2 s10; the links walk, 2026-12-15)** (2)
  - presses the tile that also holds the section: a link to the Vision opens Mission & Vision
  - lands on a section drawn as a chapter of the page, never on a tile
- **the field status line** (2)
  - says nothing when there is nothing to say
  - says a scenario's own value, with its reset

#### openPlace.test.ts (9)

- **where each kind of link is sent (openPlace)** (3)
  - a card: its page, with the card and its field to open there
  - a field: its page, with the field to open there
  - a setting: Settings, at its row, Back returning where the link was
- **the page lands on the card** (5)
  - a card link (the Calendar, Card Notes, the Glossary) opens the floating card and focuses its field
  - a card held with its kind's prefix (a founder's) and a pair stacked (a legal expense under its requirement) still lands on its own field
  - a field link (Search's Fields, a Note's link) to a field on a floating card opens the card first
  - an answer link (Search's Your answers) on a floating card opens the card and focuses the answer
  - a field in a tile's dialog: the tile that holds it is pressed
- **the Calendar's dates name their card and field** (1)
  - a supplier's start and end, and a legal fee

#### SectionTiles.test.tsx (49)

- **the section tiles of 3. Infrastructure & Capability** (5)
  - places Infrastructure's four tiles two by two, with no group headings
  - shows a section's view as one category tile per category (whatever it holds, the empty ones too), ending with the section's add tile
  - gives Offering's Capability four tiles, two by two, and, outside both sections (under Offering's Capability's card), the Inventory tile and ONE grey Completed tile once an activity is completed
  - measures its tiles in a box of its own, the tiles' size container
  - keeps a category the founder added earlier as a category tile beside the standard ones
- **ONE SHAPE for every set of tiles, boxes and card boxes** (3)
  - puts 1 to 3 in a single row, exactly 4 in a 2 x 2 square, and 5 or more in two rows
  - sizes a group on the page from the three-across rule up to three across, and from its own count beyond
  - keeps Offering's Capability at four tiles, two by two, however many cards and channel-made cards it holds
- **MASTER TILES NEVER CHANGE THEIR SIZES, AND LAYOUT (owner, 2026-11-09)** (2)
  - draws a chapter of three large tiles as the 2 x 2 of four, its fourth place empty, at the size of four
  - keeps three tiles that are not master tiles in one row of the page's small size
- **tile anatomy: the title at a third of the height, underlined, a list of what the section includes** (3)
  - lists what each tile includes and says it again in the tile's accessible name
  - draws a group's title on ONE line, whole in its tooltip, inside its category's view
  - cuts a long accessible name sensibly
- **an empty section shows a small + under its title** (9)
  - draws no small + on a page tile that has the + box (the box is its +), only the note 'No items yet'; the group tiles of a dialog, which have one too, do the same
  - marks a subcategory box with no cards yet, and not one that holds some
  - opens an empty category on ONE new blank card, FLOATING, its name focused; left blank, the card is removed again and the + stays
  - also removes a blank card when its floating card is closed with Escape
  - keeps the card once anything is written in it: the tile lists it, and pressing the tile opens that one card floating
  - keeps a card that holds any input other than its name
  - adds a card with the add box of the grid, which closes the grid and opens the new card floating
  - opens an empty group tile on a blank card, floating under the group's name, and keeps it once written
  - lets a link to a card press its tile, its category tile, its group tile and the card's tile: the last one opens the card floating
- **a section tile's dialog** (7)
  - opens the section's content in a modal dialog named after the section, and the page behind is inert
  - puts the Back button at the lower left: the last thing in the dialog, after the content
  - closes with Back and returns the focus to the tile that opened it
  - closes with Escape, returns the focus to its tile, and the key goes no further (it is the page's Back)
  - lets an open list take Escape first, then the dialog
  - keeps the page as it was: a card written in its floating card is still there when the tile is pressed again, nothing is re-created
  - is editable as the section was: a card written in the dialog is saved
- **tile and dialog titles: an & never ends a line** (1)
  - joins an & to the word after it with a no-break space, only in what is drawn
- **a category with several groups opens on tiles** (6)
  - shows a tile for each group of every category with cards, inside the category tile of the Resources view
  - opens a group's card tiles in place of the grid, named as the dialog's subtitle; a card tile closes the grid and opens its card floating; Back and Escape return to the grid first, then close
  - starts on the tiles each time the dialog opens
  - lays the tiles out as the page's tile size, the add tile (half size) apart: Utilities 1, Documents & Rights 4, the Partners category and Suppliers
  - has no 'Add other' tile: the groups are a fixed list, so the group tiles end with the last group, and the add tile of a group's cards (the same size) adds a card
  - shows Offering's Partners as a category tile, and Infrastructure's Operational activities as one, each opening its cards
- **a list of cards as closed square boxes** (5)
  - draws each card as a box with its number and name, and opens that card, fully editable, FLOATING, on pressing it
  - ends the boxes with the add box, which adds a card and opens it at once
  - styles a completed activity as inactive, after the active ones, its number carrying on
  - shows every card as the one card tile: the page's size, in one grid from the left, the page tile's lines
  - grows a card tile 110% INWARDS from the side of its grid it stands on
- **a Workspace is one tidy resource card** (2)
  - holds the Workspace fields in the normal card flow, below its name and its Category cell, with no form or card of its own
  - is styled by the resource card's rules: no stylesheet rule names a Workspace form or card any more
- **the marks on the lines of a tile's list** (2)
  - draws a category with no card in the muted ink (4.5:1 on every tile ground, never by opacity) (its text and bullet), and not one that holds a card
  - draws no Channel line and no channel teal on Offering's Resources or Partners & Suppliers lists: a card a channel links to is the founder's own
- **the slide of a long title** (3)
  - slides a title cut by an ellipsis to its end while the pointer is over its tile, and back when it leaves
  - does not move a title that fits; one that is cut slides whatever the motion setting (it moves only under the pointer, and is the one way to read it)
  - keeps the title's box: the slide is a scroll, so its size and place are the same
- **The first tile's hint (Interface 11, section 6)** (1)
  - stands above the first tile's questions once on the device, and goes with the first answer

#### tileLayers.test.tsx (30)

- **the tiles' stylesheet** (5)
  - draws every tile a true square of one size token, left-aligned in a 12px grid of the one shape
  - keeps page 3's heading and the cards' title rows in place and scrolls each card's body on its own
  - sets the page's two cards side by side in the page's two equal columns, stacked where every page's chapters stack (under 900px, a portrait window or under 640px tall)
  - draws no rule down the left of a group of sections any more
  - centres the content of every dialog across it, starting at the top
- **the page's cards and titles** (6)
  - gives each card its column title as its one label, with no head of its own, and nothing in it folds
  - lines up the first tile rows of the two cards with a heading-height row in Capability
  - gives each title its guidance in its own 'i' (owner, 2026-12-03: arrows that give information become an 'i'), closed to begin with, one open at a time
  - closes the guidance with Escape (the key goes no further) and with a press outside it
  - sets the tile titles at the body step, one under the item step (owner, 2026-12-27), with the bold tracking (Design 2 s4, "Text sizes by screen group"; s6, "Tracking follows weight")
  - sizes every text by its purpose in each screen group (owner 2026-12-08): page, chapter, dialog, item, body, small
- **the dialog's square and backdrop** (2)
  - measures a page-wide frame from the underline of the page heading to 12px above the window's foot, over the footer's band (owner, 2026-11-12), the page card area's width, at most 92% of the window's
  - closes on a click on the dimmed backdrop, not on one inside the dialog or a drag that began inside
- **the Founders tile: the founders are tiles, and a card opens floating, the width of any card** (5)
  - is no exception: every dialog has the one frame, so none carries a wide class
  - shows the founders as card tiles (name and role), however many there are, with no open cards in the dialog
  - pressing a founder tile opens that founder's card floating, in the card width of every other card
  - names a founder's tile for a link to it, which presses it (data-opens)
  - lists each founder with the rate of their responsibilities on the Founders tile
- **the app header over the page's layers** (2)
  - is never made inert by a dialog, though the page around it is, and the header z-order rule is in the stylesheet
  - lets a press or an Escape in the header alone: a press there does not close a floating card, an Escape typed there with Notes open is Notes’
- **tailPlacement** (3)
  - puts the tail tile right of the last tile of a 2 x 2 square, in a third column
  - fills the first free cell of a short last row
  - starts a new row when the last row is full and wide
- **THE CAROUSEL ARROWS beside the card or the section opened last** (2)
  - goes to the next and the previous card of the tile, round its ends
  - goes through the sections from an opened section, and leaves the dialog's own arrows out of sight under a card
- **THE ROWS OF A TABLE THAT HOLD THE OPEN CARD (a Journey Stage's subchannels; owner, 2026-11-16 23:58)** (2)
  - frames the whole row of the card now open -- every cell but a channel cell spanning other rows --, follows the carousel arrows, and scrolls the dialog to it
  - draws one frame round the row in the links' blue, the colour a link frames its target in; the name keeps its own weight
- **A DIALOG UNDER A FLOATING CARD (owner, 2026-11-17 00:22: "Hide it")** (1)
  - hides its rail and arrows while the card is open, whether or not the card has cards beside it, and shows them again when it closes
- **an empty card is taken away however its layer is left (layout rules, section 11: "An empty card is taken away when it is left")** (2)
  - removes a blank card whose dialog closes with the layer under it (Escape closes every layer)
  - removes it once when it is left with Back, a layer at a time

#### tileParts.test.tsx (6)

- **a card tile** (2)
  - **a card tile's linked lines** (2)
    - are named by the card each opens, and a press still says which line it was
    - keep their numbers where no card is named
- **the carousel arrows** (1)
  - **only the topmost layer shows its carousel arrows** (1)
    - hides a layer's arrows when a layer over it becomes a carousel after it is drawn (its step known later)
- **the titles** (3)
  - **a title stands only over what it titles** (3)
    - puts a tile's sub-title over its lines, in capitals, centred, the lines bulleted
    - leaves the sub-title out where nothing stands under it
    - draws a dialog's titled section only where it holds something

### src/data/

#### resourceIcons.test.ts (2)

- **the Resources' symbols** (2)
  - names a category's file from its words
  - has a symbol for each of the nine categories, and none for a founder's own

#### systemIcons.test.ts (1)

- **the symbols (System, Resource, Capability)** (1)
  - choose one drawing at every width: ranges from one width to the next, no gap

### src/framework/engine/

#### ampersandLabels.test.ts (2)

- **labels and options say & (owner, 2026-10-29/30 and 2026-11-19)** (2)
  - has no ' and ' in a label the app writes, but the sentences and names kept on purpose
  - has no ' and ' in a title or heading the app draws

#### CardDates.test.ts (8)

- **a card's dates in the cash flow** (5)
  - a monthly cost runs from the month of its Start date
  - a cost every two years falls in its first month, then 24 months on (Questions 10, decision 2)
  - an End date stops it in that month
  - a one-time cost falls in the month of its Start date
  - an annual cost recurs from its month
- **a cost that comes again on the Calendar (owner, 2026-12-16: "Why the monthly expenses are not shown on the calendar?"; "I wanted to see the scheduled expenses on the calendar")** (3)
  - a monthly price falls due each month on its Start's day, the month's last day where shorter, until its End
  - keeps to last year to three years on, and a one-off or per-unit price has no payments of its own
  - a resource and a partner with a monthly price, and a yearly legal fee, put a payment on each date

### src/framework/engine/cards/

#### CardCompleteness.test.ts (11)

- **incomplete cards** (5)
  - a resource needs its name and status, and at Costs a price and a frequency; at Partners & Suppliers who
  - a partner or provider needs its price and frequency; an activity a performer
  - an untouched Workspace or founder is not an error; a half-filled one is
  - the counted capability leaves incomplete cards out and strips the Workspace and the founder; the stored answer is untouched
  - every Workspace card is judged on its own and left out of the counts on its own
- **a card with no category yet** (1)
  - a new Activity or Partner / Provider (no category yet) lacks its Category first, and is kept as stored; the cards of a chosen category do not
- **a card's tile** (3)
  - says a Profile's age, kind of work and first goal
  - says an Offering's Type, what it is (started from the activity code) and what one sale is (the Offering cards plan, 2026-12-22)
  - says a Competitor's Type, reach and size, leaving out what is not answered
- **what a card of the Identity, Brand, Foundation and Strategy Systems still lacks** (2)
  - a card that holds nothing is not flagged; one that holds something but not what it needs is
  - a card of a Segment or a Strategy card needs its name once anything else is written

#### GeneratedCards.test.ts (6)

- **generated cards** (3)
  - asks about a generated card its parent stops naming, and nothing else names
  - keeps a generated card another card names
  - does not ask about a card made in the same change, or one made on its own
- **generated cards and their parent's removal and Offerings** (3)
  - asks about a generated card whose parent was removed
  - makes a generated card serve the Offerings of its parent
  - adds, never removes: another connected card's Offerings are added, the user's own stay, and the parent's change does not take them off

### src/framework/engine/fields/

#### FieldKeys.test.ts (10)

- **field keys** (4)
  - keeps a key saved under the US spelling when its label is written in UK English
  - names a field by System, page and path, and reads the name back
  - keeps a segment holding / or : whole
  - turns a label into a segment
- **reading and writing by path** (1)
  - writes a copy along the path, sharing the rest
- **the field registry** (2)
  - lists a page's fields as they are recorded
  - knows a page's own sections without rendering it
- **a yes-or-no choice** (1)
  - is two choices that are each other's no
- **currentFieldKey** (1)
  - leads a key saved under a renamed label to the field's key now
- **a field's kind** (1)
  - is an answer unless it is a status, a link, a display setting, a name or a choice with its own not-yet

### src/framework/engine/status/

#### PageStatus.test.ts (6)

- **page status** (6)
  - every page of every untouched System is not started
  - a page with some answers but a required one missing is in progress
  - a page is defined exactly when the validator has nothing to report on it
  - the Roadmap, which asks nothing, follows the Strategy pages it is drawn from
  - ids and untouched defaults are not answers; a word or a number is
  - a System is defined only when every page is

#### SectionStatus.test.ts (6)

- **section status** (6)
  - a columns page: each column not started, in progress or defined on its own
  - a bespoke page: a required section half answered is in progress
  - a saved legal-item "not applicable" tick is ignored, and VAT's old value reads as not registered
  - optional sections are never in progress for being empty, and defined with their page
  - a complete example page has every section defined
  - the Strategic Period's Themes, each from its own Goals and Objectives

### src/hooks/

#### useListAutoFormat.test.tsx (4)

- **useListAutoFormat** (4)
  - turns a plain '- ' at the start of a line into a real bullet
  - normalizes every '- ' line in a pasted multi-line block into real bullets
  - keeps a renumbered run sequential when Enter inserts a new item in the middle
  - keeps the cursor at the end of a pasted numbered block whose renumbering adds a digit

#### useScrollRules.test.tsx (1)

- **useScrollRules: the space under a long page's end** (1)
  - stays on where it adds nothing (a phone's page), instead of switching off and on at every change

#### useTopSidePanel.test.tsx (1)

- **the side panel opened last stands on top** (1)
  - the Calendar opened over the Notes is on top; closed, the Notes are again

## Design system & docs: every test

The look stays on the tokens, the design library agrees with the app, the documents name only what exists, the Systems' Markdown files agree, and the house rules.

### src/docs/

#### documentAssets.test.ts (1)

- **the rulebook's section on the assets** (1)
  - has a part for every asset, with its numbers and its findings

#### documentReferences.test.ts (8)

- **the documents' references** (8)
  - read the code (the check is not run on nothing)
  - find a name the code lacks
  - take a family of properties (--theme-) as found when one starts with it
  - docs/08-design/02-layout-rules.md names only custom properties, classes and files the code has
  - docs/03-specifications/03-business-system/04-infrastructure-and-capability.md names only custom properties, classes and files the code has
  - docs/04-foundation/01-current-design.md names only custom properties, classes and files the code has
  - docs/04-foundation/02-card-structure.md names only custom properties, classes and files the code has
  - docs/11-ai/08-card-kinds.md names only custom properties, classes and files the code has

#### documentValues.test.ts (4)

- **the token values of the documents** (4)
  - read the stylesheets (the check is not run on nothing)
  - work out var() and a calc() of plain numbers, and take the base value, not a reading mode's
  - find the token rows of a table and a number that differs
  - compare a good number of rows

#### generatedDocsStable.test.ts (4)

- **the generated documents hold nothing that changes by itself** (4)
  - the indexes are the same on another day and without the history
  - the questions register names no commit
  - a new test changes only its own file's part of the tests list
  - a run of some files writes the same list, keeping every other file's part as written

#### interfaceDocs.test.ts (5)

- **the generated Interface documents match the code** (4)
  - Interface 1, the text holders (node tools/scripts/catalogue/text-holders-doc.mjs)
  - Interface 3, the Frequency options (npx vite-node tools/scripts/catalogue/frequency-options.mjs)
  - Interface 5, the text links (node tools/scripts/catalogue/text-links-doc.mjs)
  - Interface 8, the help texts (node tools/scripts/catalogue/help-texts-doc.mjs)
- **the nightly walk keeps one open issue for documents out of step** (1)
  - adds a later run's patch to the open issue instead of opening another (issues 760 and 769, 2026-12-27)

#### interfaceInStep.test.ts (4)

- **the Interface docs are in step with the code** (4)
  - every name they quote is in the code
  - Interface 7 s1: every name pattern becomes a "Click to ..." sentence
  - Interface 7 s4: each tooltip is said as the doc says, and its words are in the code
  - Interface 7 s5: the Ctrl keys of the table are the keys the code answers to

#### logGather.test.ts (4)

- **the log's entries, one file each** (4)
  - takes one row dated as its name, word for word
  - refuses a name without its date, a row of another day and two rows
  - gathers the rows under the table's head, newest day on top, and keeps every row there was
  - keeps the log's folder when every entry is gathered, so the log's link to it holds (nightly issue 798, 2026-12-28)

#### workflowLimits.test.ts (3)

- **the layout workflow stops a hung job** (1)
  - gives every job a time limit of 30 minutes or less (2026-12-29)
- **the required result checks report on a run started by hand** (2)
  - .github/workflows/layout.yml layout-result runs on workflow_dispatch
  - .github/workflows/screens.yml screens-result runs on workflow_dispatch

### src/framework/parser/

#### contentRelations.test.ts (63)

- **dynamic field links** (12)
  - finds the links to check
  - system-answers/14_DataGovernanceSystemAnswer.md:23 (Data Inventory: Data Asset) resolves
  - system-answers/17_FinanceSystemAnswer.md:15 (Business System / Revenue & Pricing: Revenue Streams) resolves
  - system-answers/18_StakeholderSystemAnswer.md:23 (Stakeholder Categories: Category) resolves
  - system-answers/18_StakeholderSystemAnswer.md:35 (Stakeholder Register: Stakeholder) resolves
  - system-answers/18_StakeholderSystemAnswer.md:47 (Stakeholder Register: Stakeholder) resolves
  - system-answers/18_StakeholderSystemAnswer.md:59 (Stakeholder Register: Stakeholder) resolves
  - system-answers/21_SocialMediaSystemAnswer.md:27 (Audience Profiles: Name) resolves
  - system-answers/22_Metrics&ReportingSystemAnswer.md:23 (Performance Areas: Performance Area) resolves
  - system-answers/23_QualitySystemAnswer.md:23 (Quality Standards: Quality Area) resolves
  - system-answers/23_QualitySystemAnswer.md:35 (Quality Standards: Quality Area) resolves
  - lists no fixed link as known
- **shared field suffixes** (2)
  - reads the registry
  - name only registered Fields
- **Answer, Questions and Help files** (49)
  - every System has all three
  - 01 Identity System: Questions list the same Sections
  - 01 Identity System: Help lists the same Sections, or says it is absent
  - 02 Brand System: Questions list the same Sections
  - 02 Brand System: Help lists the same Sections, or says it is absent
  - 03 Business System: Questions list the same Sections
  - 03 Business System: Help lists the same Sections, or says it is absent
  - 04 Strategy System: Questions list the same Sections
  - 04 Strategy System: Help lists the same Sections, or says it is absent
  - 05 Client System: Questions list the same Sections
  - 05 Client System: Help lists the same Sections, or says it is absent
  - 06 Project System: Questions list the same Sections
  - 06 Project System: Help lists the same Sections, or says it is absent
  - 07 Product System: Questions list the same Sections
  - 07 Product System: Help lists the same Sections, or says it is absent
  - 08 Operations System: Questions list the same Sections
  - 08 Operations System: Help lists the same Sections, or says it is absent
  - 09 Innovation System: Questions list the same Sections
  - 09 Innovation System: Help lists the same Sections, or says it is absent
  - 10 Documentation System: Questions list the same Sections
  - 10 Documentation System: Help lists the same Sections, or says it is absent
  - 11 Research System: Questions list the same Sections
  - 11 Research System: Help lists the same Sections, or says it is absent
  - 12 Knowledge System: Questions list the same Sections
  - 12 Knowledge System: Help lists the same Sections, or says it is absent
  - 13 Asset System: Questions list the same Sections
  - 13 Asset System: Help lists the same Sections, or says it is absent
  - 14 Data System: Questions list the same Sections
  - 14 Data System: Help lists the same Sections, or says it is absent
  - 15 Governance System: Questions list the same Sections
  - 15 Governance System: Help lists the same Sections, or says it is absent
  - 16 People System: Questions list the same Sections
  - 16 People System: Help lists the same Sections, or says it is absent
  - 17 Finance System: Questions list the same Sections
  - 17 Finance System: Help lists the same Sections, or says it is absent
  - 18 Stakeholder System: Questions list the same Sections
  - 18 Stakeholder System: Help lists the same Sections, or says it is absent
  - 19 Publishing System: Questions list the same Sections
  - 19 Publishing System: Help lists the same Sections, or says it is absent
  - 20 Website System: Questions list the same Sections
  - 20 Website System: Help lists the same Sections, or says it is absent
  - 21 Social Media System: Questions list the same Sections
  - 21 Social Media System: Help lists the same Sections, or says it is absent
  - 22 Analytics System: Questions list the same Sections
  - 22 Analytics System: Help lists the same Sections, or says it is absent
  - 23 Quality System: Questions list the same Sections
  - 23 Quality System: Help lists the same Sections, or says it is absent
  - 24 Improvement System: Questions list the same Sections
  - 24 Improvement System: Help lists the same Sections, or says it is absent

### src/library/

#### componentTokens.test.ts (4)

- **the component tokens** (4)
  - are what the library says: the generated stylesheet is the library's, token by token
  - hold the sizes of the owner's decisions: a cell 44, a box button 32, a mark 24
  - have the corner steps the app's own token file holds (the app does not import the library, so it carries the three numbers itself)
  - are read by the stylesheets and written by none of them

#### contract.test.ts (11)

- **the asset contracts** (11)
  - names every asset once and gives it a variant, a state and a contrast need
  - lists only custom properties its stylesheet reads
  - gives the label arrow the shape its stylesheet draws
  - gives the plus box the sizes and the swap its stylesheet draws
  - gives the info note its 16px disc, the 24px hit area, the gap and the page-3 stroke its stylesheets draw
  - gives the remove x the size, the stroke, the bars and the swap its stylesheet draws
  - gives the in-cell x its 24px target, no frame, the X in red, the growth of a quarter with a soft glow (owner, 2026-11-23 17:28 UTC+2), the ring and the reduced motion (owner, 2026-11-14 12:29)
  - gives the rails the gaps, the growth, the rings and the wide breakpoint their stylesheet draws
  - gives the back button the arrow, the gaps and the rail form its stylesheets draw
  - gives the fold arrow the size, the stroke, the triangle and the focus its stylesheets draw
  - gives the dropdown the steps, the list and the options its stylesheets draw

#### floatingCard.test.ts (5)

- **the floating card base's contract** (5)
  - exists and lists its sizes by screen class and its parts top to bottom
  - has the sizes the stylesheets give: every size row with a property is that property's value in every class
  - names, in its parts, gaps that are the properties' values
  - keeps its geometry equal to its size table
  - names the WCAG 2.2 criteria that apply

### src/library/data/

#### library.test.ts (7)

- **the assets library** (7)
  - holds a card's parts with their colour tints, each the step of the tokens it names (owner, 2026-12-08: "This bands' colour tint, should be part of the design system")
  - is sound: unique coded assets, described variables, variants that edit their own asset, requirements and placements that exist
  - holds the owner's split of the buttons: the x and the plus are one asset, the i is another
  - has the families of the owner, every component in a group, and the frame with its variants
  - says what kind every component is, and where each variant belongs
  - has every category, and no asset twice
  - builds fields from components and cards from fields

### src/library/inventory/

#### inventory.test.tsx (4)

- **the inventory** (4)
  - has a part for every component, tile and frame asset of the library, and for each of their variants
  - draws no part for a code the library does not have
  - builds every component, tile and frame, and each variant, without a failure
  - builds every field from its components, and every card from its fields

### src/library/logs/

#### diff.test.ts (6)

- **the log difference** (6)
  - has no change when nothing changed
  - case 1: a new asset, placed: both logs, with where
  - case 2: an existing asset placed, moved, and removed: the library log states where
  - case 3: a component placed without the library: the app log only, marked not in the library
  - logs an edit of an asset, naming the fields that changed, and a table row change in the app log
  - logs every asset as added from an empty state

### src/library/model/

#### check.test.ts (7)

- **the library checks** (7)
  - accepts a sound library, and the x and the + as variants of one asset
  - rejects a malformed or repeated code
  - keeps every asset unique by category and name
  - rejects letters that are not the category's kind
  - needs every variable and value named and described
  - keeps a variant inside its asset, numbered in order, with values of the asset's variables
  - rejects a requirement or a placement that points at nothing

### src/library/tables/

#### tables.test.ts (3)

- **the tables of the app** (3)
  - has every table, each with rows and with unique ids that start with its code
  - points from each table to an id that exists in the table above it
  - holds the four Foundation systems and the three parts of the app

### src/styles/

#### layers.test.ts (1)

- **the layers' order** (1)
  - stacks the page's rails, a title's help, the Calendar, Notes and the header in that order, and the header's Menu above the side panels

#### lintStyles.test.ts (10)

- **the style lint's rules** (7)
  - finds a colour literal in any property, and not one built from tokens
  - never reads a comment
  - accepts a corner that is a token, zero, a circle or a pill, and finds a px literal
  - accepts a gap that is a token, zero or normal, and finds a px, em or vw literal
  - accepts a query of the catalogue and finds one outside it
  - skips the generated files
  - compares with a baseline: more of a known value or a new value is new; fewer is gone
- **the stylesheets** (2)
  - are all read (the lint is not run on nothing)
  - keep the baseline tight: it lists nothing the stylesheets no longer hold
- **the one underline** (1)
  - is set in one place only

#### looks.test.ts (29)

- **the second colour of a patterned action mark** (4)
  - keeps the second colour and every hue's ink at 3:1 on the surface (--bg-surface), light
  - keeps the second colour and every hue's ink at 3:1 on the surface (--bg-surface), dark
  - keeps the second colour and every hue's ink at 3:1 on the surface (--bg-surface), sepia
  - is a stripe (4px bands at 45 degrees) and a cross-hatch of it, read as --tint-fill
- **the button colour family** (5)
  - is the app's blue out on the page
  - is set by a Segment, Theme or section card from its palette colour
  - is set by the Completed group in its grey
  - is what the outlined buttons read, at rest and under the pointer
  - leaves no page colouring an add button of its own
- **the neutral card ground** (4)
  - keeps every card text at 4.5:1 on it, and differs from the white boxes, light
  - keeps every card text at 4.5:1 on it, and differs from the white boxes, dark
  - keeps every card text at 4.5:1 on it, and differs from the white boxes, sepia
  - is the ground of every neutral card
- **the completed grey** (4)
  - holds its head text at 4.5:1 on its grounds, light
  - holds its head text at 4.5:1 on its grounds, dark
  - holds its head text at 4.5:1 on its grounds, sepia
  - draws the group's head and its cards from the family (the done tag is no longer drawn: no screen renders it)
- **the drag hand** (2)
  - is drawn, sharp at 1x and 2x, with the browser's hand as the fallback
  - reaches every grip, and no rule falls back to the bare keyword
- **the financial label-and-amount lists** (2)
  - space their rows by --space-field, in one rule
  - put each amount on the first line of its label
- **the Capability and System row highlight** (3)
  - is one rule for both kinds of row
  - leaves no list its own highlight colour
  - draws every row's text through the list ink, and gives each theme its highlight
- **one tick box** (3)
  - gives every checkbox one fixed size that a wrapping label cannot squeeze, beside its label's first line
  - leaves no checkbox a size of its own
  - underlines a tick-box option's words under the pointer, and gives its box a field's hover
- **a tick box's click area** (1)
  - is only the box and its words: the label is as wide as they are
- **a radio's reaction** (1)
  - reacts under the pointer as a tick box does: its words underlined and the round's glow ring

#### stylesheets.test.ts (6)

- **the stylesheets' one order** (5)
  - is imported first by main.tsx, and main.tsx imports no stylesheet of its own
  - is the only place a component imports a stylesheet from
  - holds every stylesheet, itself or through one that brings it in
  - brings every sheet into the cascade layer app, the layers declared once before any rule (Research 20, step 3)
  - holds no extra weight in the layer screen, and elsewhere no more than recorded (Research 20, step 3)
- **the tint steps** (1)
  - are taken from their tokens wherever a part is drawn in its card's ink at a step's strength

### src/styles/tokens/

#### tokens.test.ts (1)

- **the generated colour files** (1)
  - reads every seed of every mode as a plain colour

### src/test/

#### layoutProbe.test.ts (4)

- **the layout probe's rules** (4)
  - counts two measures as equal within the tolerance, and a hundredth over for rounding
  - groups boxes whose tops are close into one row, top to bottom
  - lists the distinct values in use, the commonest first
  - names the controls of a column whose left edge is not the first's

#### noEmDash.test.ts (2)

- **no em dash in the app's own text** (2)
  - keeps the title separators it allows where they are
  - finds no sentence em dash in the source or the content

#### noFixedPageNumbers.test.ts (1)

- **the app's texts** (1)
  - name a page or a chapter by its name, never by a fixed number

#### noSemicolon.test.ts (4)

- **no semicolon and no em dash in the app's wording** (4)
  - finds a semicolon between words, and passes code and entities over
  - finds none in the source's strings
  - finds none in the content Markdown
  - finds none in the two examples
