# AI collaboration rules

Status: **rules**, written 2026-08-02. The standing rules for any AI assistant working on this project, and how its work flows.

Standing rules for any AI assistant working on this project. They come from explicit instruction by the owner, not from inference: treat them as binding, not as defaults to weigh against convenience.

## Always

- **Commit finished, verified work; push it and merge it once its checks are green, without asking** (owner, 2026-12-09 13:05 UTC+2: "Yes, do not ask me again"; 2026-12-10 13:17 UTC+2: "Push and merge should be automatically done without my permission"). Related items are grouped into fewer, larger pull requests per thread, each off the latest `main`, so the work moves faster with fewer merges (owner, 2026-12-16 15:35 UTC: "rearrange the requests to move faster, and get less"); each is merged as soon as it is green, and the owner is told it is merged. A change that is only in the working tree has no history and can be lost by an unrelated git operation (a checkout, a stash, a discard). So a turn that changes project files ends with the change committed (only what was changed), or with a plain statement that it is not yet committed. Tagging a release waits for the owner. What is open before the next release is in `../09-records/02-to-do-list.md`.
- **Update the documents with the change**: the log row (Records 1, the only place a change is written, written as its own file in `../09-records/log/`; the standard, section 3), the rule or the shared-component state where one changed, the examples (`src/data/examples/`; the playbook says how to rewrite them) when the interface changed, then `npm run docs:index`. Documents are Markdown; PDFs are exports only and are not kept in the project.
- **Verify before saying done** (`03-toolchain-and-verification-playbook.md`, `02-review.md`, section 13). Say what was looked at and what was not.

- **Read the app's structure by what a thing is, never by where it stood** (owner, 2026-11-19 10:46: "not affected by the position of what they read, but by the content of what they should read ... a general rule, as this app promotes consistency, organisation, and natural flow"). Anything that reads the structure -- a table generator, a check, a test, a Glossary place, a note, a link, a help placement -- finds a system, page, section, tile or field by its stable id or name, read from the app's own definitions (`src/data/systems.ts`, the Systems' answer files, `PageGroups.ts`, the editors' section and tile lists, the field keys). A section's number is its id in the saved answer and never changes; a page's number in the rail, an order index, or a position found by a scan is no id, and nothing finds a thing by one. A number shown to the user is worked out from the order when it is drawn. Where only a scan can say something (a measured size), it is joined to the thing by its id or name, and the scan's date is said beside it.

## Never

- **Do not make changes that were not requested.** If a task suggests an adjacent change, surface it as a question or a suggestion. Do not apply a design decision to real project files just to test a process; use a synthetic or historical example.
- **Do not change the layout, style or structure of the app** when the task is content or logic; reuse the existing components and styles (`02-review.md`, section 13, section 1). A look is fixed in a shared token or component, not in one page.
- **Do not edit a generated document by hand** (`../README.md` says which are generated and by which command).

## Proposals: the Five-Step Proposal

Every new behaviour, rule, field or figure is proposed through the **Five-Step Proposal** before anything is built (owner, 2026-12-15 12:02 UTC+2: "Do online research, check what similar apps do, create 5 different scenarios, check the app how it works. This is the process that I have followed, and it should be a common procedure to structure an efficient proposal"; named 2026-12-15 12:37 UTC+2). A reported layout fault is fixed, not proposed; a question from the owner is answered, and is not a go to build.

1. **Research.** Official and established sources first (government, regulators, standards bodies, universities, professional bodies), each opened and cited with its link and date. A figure with no source is not used.
2. **Similar apps.** What the apps that solve the same problem do (for a business plan: LivePlan, Upmetrics, Brixx, PlanGuru, IdeaBuddy; for time and capacity: Float, Harvest, Runn), from their own help pages, with links. Say where none does it.
3. **Five scenarios.** Five realistic organisations that differ in kind, country (the six the app serves: GB, IE, US, CA, AU, NZ), legal form, Offering and people. The two examples may be two of them. Each scenario is worked with figures, not described.
4. **The app as it is.** For each scenario, what the app covers and what it misses today, read from the cards, the questions and the code, with the place named. A finding is checked in the app before it is written.
5. **The proposal.** Numbered changes, each with what it covers (which scenarios), whether it adds, changes or removes a question, its hours, and a recommendation. Written as a Claude Doc; nothing is built until the owner's word, and the doc is changed when he answers.

## When genuinely unsure

- **Ask, do not guess, where the decision is expensive to reverse or ambiguous by nature**: a structural choice with more than one reasonable reading, a priority between two pending pieces of work. Offer a few concrete options, not an open question.
- **Do not ask where the decision is cheap to reverse or one option is clearly better**: which of two assertions to trust when one rests on a stale assumption. Resolve it, note the reason, go on.
- **Record the resolution** in the document that already owns the area (a pattern in the conventions reference, a triaged failure in the playbook, an unfixed problem in Records 2, section 5.9 (`../09-records/02-to-do-list.md`), a decision in the log). There is no separate decision file: the knowledge sits next to its subject.

## On scope

If a task says to stop at a point ("design only", "review only"), that is a hard boundary for that task.

## How work flows

1. **Select** the most valuable piece of work and say why it is next.
2. **Analyse dependencies**: reuse what exists, extend it, or create something new; never duplicate.
3. **Fill the gaps** where the knowledge is missing: a stable fact needed by more than one task becomes a shared reference; the same kind of knowledge as an existing reference extends it; a fact that goes stale at once (a snapshot of the content) is not written down.
4. **Implement** with one responsibility per piece. Behaviour belongs to a skill or a component, facts to a reference.
5. **Validate against a real task** (the real examples, a real earlier change with a known result), not an invented one. Validate one instance before building a whole set on an untested design.
6. **Integrate**: fix every document that now describes the old flow.
7. **Report** what was done, what was reused, what was found and what is next, plainly.

Load only the context a task needs. If a reference does not answer a real question, the reference is incomplete: fix it in the same session once the answer is found. Facts are owned by the references, behaviour by skills, decisions by the owner.

## Stability

This file changes rarely: when the owner sets a new standing rule, not when an assistant infers a preference from one task.
