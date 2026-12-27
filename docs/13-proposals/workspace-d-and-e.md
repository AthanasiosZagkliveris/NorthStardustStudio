# Workspace D & E: duplicate, scenarios, compare and helpers for founders

Status: **proposal**, written 2026-09-29; the two briefs D and E were gathered here on 2026-12-27. Two briefs that were not started; nothing of them is built. `09-records/02-to-do-list.md`, section 5.4, holds the state checked against the code on 2026-10-14, what is outdated in the briefs and the order. **The full text of each item (D1 to D4, E1 to E4) is held only here.**

## D. Duplicate, scenarios, compare

Same repo, branch, conventions, verification rules (NO screenshots; tests, `tsc`, `build`, and the check scripts ONLY on the screens this batch touches, at 1920 in light and dark (768 only where a layout reflows); the full light/sepia/dark × 1920/1366/768 sweep runs once in the final overall check, not per batch; localStorage backup/restore) and hard rule as `workspace-A-brief.md` in this folder — read its header first. Batches A–C are committed; build on them (store interface, format version, status, annotations/flags/notes, Review page, undo toast, search). DO NOT merge, push or switch branches. One commit per item.

Principles: one Current plan always, clearly marked; alternatives are named and visible; nothing is lost when switching or adopting; at most three choices per control; quiet by default. Terminology for users: **Current plan**, **Scenario**, **Compare**, **Duplicate**. (A *version* — past state — is NOT built in this batch.)

Reuse, don't rebuild: scenario overrides are keyed by B0's `FieldKey`; the "Changed in <Scenario> · Reset" marker goes in B0's field status line; deleting a scenario uses C1's undo toast; links to changed fields use `openField`. Put all outcome figures (break-even month, funding need/gap, lowest cash + month, runway, revenue/profit per year, repayments/interest) in ONE pure function `planOutcomes(values)` in the engine — Compare (D4) and the next batch's "What would it take?" solver both call it.

### D1. Duplicate organization
On the organizations (Landing) screen, each organization gets a **Duplicate** action beside its × (same style as other row actions): creates "Copy of <name>" directly below it with new organization id and fresh ids where ids must be unique across organizations; all Systems' answers, annotations and images copied; "last worked" cleared. Opens nothing automatically. Undo toast (C1) for accidental duplicates is not needed — the copy can be removed with × (which already has undo). Respect localStorage quota: if the copy would exceed it, show the store's clear error and don't create a partial copy. Tests.

### D2. Duplicate a card
A **Duplicate** icon button next to the × in the shared card head (tooltip/aria "Duplicate <thing>") for cards whose copy makes sense: Segments, Customer Profiles, Competitors, Offerings, funding sources, Goals, Objectives, Metrics, Activities, Resources, cost lines added by the user. The copy is inserted right after the original, named "<name> (copy)", opened (unfolded) with its name field focused and selected; its own nested content is copied with new ids (a Segment's profiles/competitors/offerings; an Objective's initiatives/metrics); references FROM other pages to the original are NOT duplicated (e.g. an Offering's revenue stream on Sustainability) — instead, where the other page lists items by the original (e.g. streams per Offering), the copy simply appears there empty like any new item. Annotations are not copied. Tests (ids unique, nested copied, references untouched, focus).

### D3. Scenarios (financial "what ifs")
- **Model:** per organization, `scenarios: { id, name, overrides: Record<fieldKey, value>, createdAt }[]` (max 3 scenarios besides the Current plan), stored with the organization (format version 2 readers ignore unknown data — confirm; bump only if needed). `fieldKey` = a stable path to an answer value (System, section, answer path/ids). Only these inputs are scenario-able (define them in one table in one module, easy to extend): plan start and length; each Offering's price and pricing model (Sustainability/revenue); demand and conversion inputs (Customer Engagement › Demand & Conversion); each cost line's amount and timing; each funding source's amount, status, and loan terms (rate, payments, start); founders' pay. Everything else is shared and not editable per scenario (fields show as normal but disabled with a quiet note "Shared by all scenarios" only while a scenario is active).
- **Selector:** on Business › 2. Customer Engagement, 4. Financial Foundation and 5. Sustainability, a compact selector in the page's header line (right side, same style as the app's small selects): "Current plan ▾" listing the scenarios, "+ New scenario…" (asks for a name in a small inline field; starts as an exact copy = no overrides), and "Compare…" (D4). Max three options visible logic: when 3 scenarios exist, "+ New scenario" is disabled with the reason.
- **Editing in a scenario:** the page shows the scenario's values (Current plan + overrides). Editing a scenario-able field writes an override; such fields show a small "Changed in <Scenario>" marker with a "Reset" (removes the override). The page header shows a subtle band "Viewing scenario: Cautious — changes here don't affect the Current plan." in the accent colour family (all themes). Every calculated panel on these pages (Funding Need, Financial Position, signals, Sustainability charts, Stress Test) uses the scenario's values. Leaving the Business System returns to the Current plan (the selector remembers nothing between visits — avoids accidental edits).
- **Scenario menu actions** (in the selector, for the active scenario): **Rename**, **Make this the plan** (adopts: the scenario's overrides are applied to the Current plan; the replaced Current values are kept as a new scenario named "Plan before <date>" so nothing is lost — this counts toward the 3 max; if full, ask to remove one first), **Delete** (with the undo toast).
- **Documents, Review, status, search:** always use the Current plan. The Business Documents page shows a quiet line when scenarios exist: "Documents use the Current plan. Compare scenarios →".
- Use the existing what-if mechanism (`withWhatIf` in FinancialModel, the Stress Test) where it fits rather than a second calculation path.
- Tests: override resolution, editing/reset, calculations per scenario, adopt with the "Plan before" safety copy, delete/undo, persistence/export/import.

### D4. Compare
- **Entry:** "Compare…" in the scenario selector, and a **Compare** item on the organizations screen (when ≥2 organizations). Route `/compare`, page title "Compare", same header/themes; Escape goes back.
- **Choose:** up to three columns of the same kind — either scenarios of the current organization (Current plan + scenarios; preselect all, max 3 columns) or organizations (pick 2–3).
- **Rows, outcome figures first:** break-even month; funding need; funding gap; lowest cash and its month; runway / months of cash; revenue and profit (before tax) per plan year; total loan repayments and interest; for organizations additionally legal form, main Segment, number of Offerings. Then **Inputs**: every scenario-able input (scenarios) or headline answers (organizations). **"Show only differences"** on by default; differing cells highlighted by shape/weight + colour (not colour alone); the best value per outcome row marked with a small "best" tag where "best" is unambiguous (earlier break-even, smaller gap, higher lowest cash, higher profit) — no tag for neutral rows.
- **Column actions:** scenario → **Make this the plan** (same as D3); organization → **Open**. Nothing editable in Compare.
- Wide tables scroll inside their own container; the first column (row labels) sticky; at 768 the table scrolls horizontally with the sticky label column. No overflow.
- Tests: metrics per column from the model, differences filter, best-tag rules, actions.

### Report
Reply with only: Status, commits, one-line test summary, concerns, then a concise report per item.

## E. Helpers for founders

Same repo, branch, conventions, verification rules (NO screenshots; tests, `tsc`, `build`, and the check scripts ONLY on the screens this batch touches, at 1920 in light and dark (768 only where a layout reflows); the full sweep runs once in the final overall check; localStorage backup/restore) and hard rule as `workspace-A-brief.md` in this folder — read its header first. Batches A–D are committed; build on them. DO NOT merge, push or switch branches. One commit per item.

**Reuse, don't rebuild:** `planOutcomes(values)` and the scenario model (D), `FieldKey`/`openField`/field status line (B0), the Review page (B3), the undo toast (C1), the document engine (BusinessDocuments/ExportRenderers/PdfExporter/MarkdownExporter), the app tooltip (`.app-tooltip`), InfoNote.

### E1. "What would it take?"
- On Business › 5. Sustainability, a quiet panel under the results titled **What would it take?** with three questions, each answered in one line, changing ONE input at a time (the input most directly tied to the goal; state which):
  1. **Break even by** [month picker, default: 12 months after plan start] → "Charge $X per <Offering> (now $Y), or win N <unit> a month (now M)." — per main Offering (largest revenue); if several Offerings, pick the largest and say so.
  2. **Close the funding gap** → "You need $X more funding, or running costs $Y a month lower."
  3. **Never run out of cash** → "Start with $X more, or <the smallest change that works: delay the largest one-time cost to <month>>".
- When a goal is already met: "Already breaking even in Jul 2027." / "No funding gap." / "Cash never runs out."
- Solve with a bounded search (bisection) over `planOutcomes` (no second calculation path); results in whole currency units and one-decimal volumes; unreachable → "Not reachable by changing <input> alone."
- Each answer has **Try this** → creates a scenario (D3) named e.g. "Price $2,750" with that single override and opens it; if 3 scenarios exist, the link is disabled with the reason. Tests: solver correctness against planOutcomes, met/unreachable cases, Try this.

### E2. Lender-ready check
- On the Review page (B3), a first section **Ready for a lender?** with ~10 automatic checks, each ✓ or ○ with one plain sentence and, when open, **Go there** (`openField`). Rules in one module (easy to extend; later an investor list can reuse the mechanism). Suggested rules (verify each against the data model; drop any that can't be evaluated reliably):
  1. Three years of projections (plan length ≥ 3 years and revenue recorded).
  2. Founders' own capital recorded.
  3. Monthly loan repayments covered: no month where repayments exceed the operating result + cash (state the worst month and amount).
  4. Funding gap closed or funding sought covers it.
  5. Use of funds listed (Funding Need rows).
  6. Management experience described for every founder (Founders Profile).
  7. Market Size & Outlook answered and not flagged "Not sure/Needs research".
  8. Pricing set for every Offering.
  9. Legal entity registered or formation planned with a date.
  10. No required Foundation sections incomplete.
- Also one line on System Selection's Business Documents card: "Lender check: 8 of 10" linking to the Review section. Not a score elsewhere; never blocks. Tests per rule.

### E3. Executive One-Pager and elevator pitch
- A fourth tab on Business Documents, **One-Pager**, with the same export (PDF, Markdown) as the other documents and the same paper look (stays white in every theme).
- One A4 page: logo (if uploaded), organization name and one-line positioning; **Problem**, **Solution**, **Market** (main Segment + market size first sentence), **Business model** (Offerings with price), **Team** (one line per founder: name, role, years/experience first sentence), **Key numbers** (small table: revenue and profit per plan year, break-even month, funding need), **Funding ask** (amount sought, use of funds, sources). Each block: first sentence(s) of the user's own answers, trimmed to fit; missing → "Not covered by the Foundation answers." The page must fit one A4 in the PDF (measure; shorten by rules, never overflow).
- **Elevator pitch:** a short paragraph at the top of the tab (not in the PDF page unless it fits) assembled from Positioning, Value Proposition and main Segment by template ("<Name> helps <segment> <value>…"), with a **Copy** button (clipboard with fallback select). Deterministic, the user's own words, no AI. Tests.

### E4. Glossary hints
- One content file (`src/assets/Glossary.md` or JSON) with ~40 business/finance/legal terms used in the Foundation (break-even, runway, funding gap, working capital, gross margin, operating profit, cash flow, pass-through, owner's drawings, EIN, VAT/sales tax, principal, amortisation, balance sheet, current liability, segment, value proposition, positioning, KPI, baseline, churn/retention, CAC, conversion rate, capacity, …), each with a one-sentence plain definition (British/US spelling as the app uses).
- A shared text renderer marks the FIRST mention per page of a glossary term (case-insensitive, whole word, plural-aware) in help/instruction text, ⓘ notes, field labels and the documents' on-screen view (not inside inputs, not in PDFs/exports) with a faint dotted underline; hover/focus shows the definition in the app tooltip style; keyboard focusable; `aria-describedby`. Never inside links/buttons. Tests: matching rules, first-mention-only, no marking in inputs/exports.

### Report
Reply with only: Status, commits, one-line test summary, concerns, then a concise report per item.

### References (user requirement — applies to E2 and E4; the global rule and allowlist from batch B item BR apply — use its `Source` type and pass its URL test)
Every lender-check rule (E2) and every glossary definition (E4) must cite at least one **valid, authoritative reference**, shown to the user as a "Source" link (reuse InfoNote's `href` source-link mechanism / the app's external-link opener) with the publisher's name, e.g. "Source: U.S. Small Business Administration".
- **Accept only:** official government and regulator sites (e.g. sba.gov, irs.gov, sec.gov, investor.gov, consumerfinance.gov, gov.uk incl. HMRC and Companies House, europa.eu, national statistics offices, central banks), official standard setters (IFRS Foundation, FASB), universities and their official business schools, libraries, extension or small-business-development centres (.edu / .ac.uk and equivalents), and official professional bodies (e.g. AICPA, ACCA, ICAEW). SCORE counts only as an SBA resource partner page with an identifiable author/organisation.
- **Reject:** open-edit or anonymous sources (Wikipedia, forums, Q&A sites), content farms and marketing blogs, and commercial explainer sites without an identifiable expert author and editorial standards (e.g. Investopedia, CFI, generic "glossary" sites). If no acceptable source exists for a term or rule, drop it or reword it to what an acceptable source supports.
- **Verify every link** (WebFetch it): it must load, be on the publisher's official domain, and actually support the definition/rule as worded; prefer stable pages (not news/PDF-of-the-day). Record for each: title, publisher, URL, date checked — keep them in the glossary/rules data file (not in code comments).
- Definitions are written in our own words (short, plain) and must agree with the cited source; no copying beyond a short phrase.
- In the report, list every reference (term/rule → publisher → URL) and any items dropped for lack of an acceptable source.
