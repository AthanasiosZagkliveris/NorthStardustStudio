# The GitHub process

Status: **playbook**, written 2026-12-12. The steps every change takes on GitHub, from a branch to `main` and the app, in order, with the document that owns each rule; read it before opening a pull request, and come back to it when unsure what comes next.

This file is the route; it holds no rule of its own. Each step names the document that owns its rule (owner, 2026-12-12 23:39 UTC+2: "document the process that we follow on GitHub. To have a guide, refer on it when it is necessary, and stay on track").

## 1. Start

1. **Related items in one pull request.** Related items are grouped into fewer, larger pull requests per thread, each off the latest `main` (AI 1, "Always"; owner, 2026-12-16).
2. **Branch from the latest `main`** (`git fetch origin main`, branch from `origin/main`). One session edits the owner's folder at a time; a cloud session works on its own branch.
3. **Docs first, then code, then checks**: the rule in its owning document, the change in the shared part, a row of the rule table for every newly reported item (Design 2 s18, "The rule table"; `docs/08-design/01-design-system-map.md`).

## 2. Before pushing

1. **Verify** in the order of AI 3, "Verify a change, in order": the typecheck, the tests the change touches, `npm run verify`'s fast checks, a look at the screens it changes. Long runs (the full layout check, the screens) run on GitHub, not on the owner's computer (AI 3, "Continuous integration").
2. **Write the log row** as its own file, `docs/09-records/log/YYYY-MM-DD-what.md` (Records 1, the only place a change is written; the standard, section 3) and run `npm run docs:index` (AI 1, "Always").
3. **Commit** with a message that says what changed and cites the rule ("Design 2 s11").

## 3. The pull request

1. **Open it** into `main` with:
   - the attribution lines the session gives, first (the session platform hands each session its own lines, so none is copied here);
   - what changed and the rule it follows, by document and section;
   - the line `Screens: phone upright, phone sideways, laptop` naming only the sizes meant to change, or `Screens: none` (AI 3, "The screen comparison").
2. **The checks start by themselves** (AI 3, "Continuous integration"): `verify` (about 4 to 6 minutes), then a small `plan` job each for `layout` and `screens` that starts only the parts with work: layout in up to nine parts, only the rows the change reaches; screens in up to fourteen, only where the change draws (AI 3, "Only the parts with work"). Twenty jobs run at once on the owner's plan, so the layout runs and the screens runs each take turns, one pull request at a time in the order they came; a run replaced while it waited (a newer push or description) ends red at once, and the newer one gives the result (AI 3, "One pull request at a time, in turn"). Each workflow ends with one result check, `layout result` and `screens result`, green when every part it started is green or none was needed.
3. **Read every check.** A red check is real: triage it (AI 3, "How to triage a red result"), fix it on the same branch and push again. Never skip, disable or baseline a known finding to turn it green (AI 3; Design 2 s18). After screens, open each place its summary lists and check it is the change meant.

## 4. When `main` moves

1. A pull request merges once `verify`, `layout result` and `screens result` are green (AI 3, "Continuous integration", "The branch rule on main"). Since 2026-12-16 it need not be up to date with `main`; because two pull requests can each be green and break `main` together (owner, 2026-12-10, PRs 339 and 343), the unit tests run whole on `main` after each merge, and a layout clash is found by the nightly run (AI 3, "After a merge"; 6.5).
2. When `main` gains a commit the branch conflicts with, take it in: `git fetch origin main && git merge origin/main`, then `npm run docs:index`, and push. Resolve a conflict by keeping both sides' meaning: in the log (Records 1, rows written before 2026-12-27 and the gathering pull requests) keep both rows, the branch's on top; in `measures.mjs` take `main`'s file and add the branch's own functions again.
3. That run is short: verify runs the unit tests the branch reaches, layout and screens only where the branch and `main`'s new commits meet (AI 3, "Continuous integration", "After main moves").

## 5. Merge

1. **Merge once every check is green**, without asking the owner (AI 1, "Always"; owner, 2026-12-10: "Push and merge should be automatically done without my permission"). Merging is the session's job, never the owner's.
2. **Auto-merge, turned on when the pull request opens** (owner, 2026-12-27 15:15 UTC+2: "is there any way to check whatever is green and promote to the queue for merging?"; first used on PR 777). Before turning it on, test the branch with the latest `main` locally: `git fetch origin main && git merge origin/main`, then the checks of section 2. Then turn on GitHub's auto-merge, squash, so the pull request merges by itself the moment `verify`, `layout result` and `screens result` are green, with no session waiting to press the button: `gh api repos/{owner}/{repo}/pulls/{n}/ccr/auto_merge -X PUT -f merge_method=squash` from a cloud session, or the pull request's "Enable auto-merge" button (docs.github.com, "Automatically merging a pull request"; it needs auto-merge allowed in the repository's settings, on since 2026-12-27). A red check leaves it waiting: fix it on the branch and push, and it merges once green. A push to the branch keeps it on.
3. **Squash**, the title kept with its pull request number, then delete the branch. The squash commit's message is the pull request's title and summary only: drop the branch's own commit lines and every "Merge branch 'main'" line.
4. **Tell the owner it is merged**, in one line, with the link.

## 6. After the merge

1. **The app updates by itself**: `main` deploys to app.northstardust.studio (Cloudflare Pages); the installed apps offer "A new version of Tiles is ready: press Reload". The owner never pulls or restarts anything.
2. **The nightly run** (02:17 UTC, `.github/workflows/nightly.yml`) walks every row at every size and opens an issue with what is new since the night before (AI 3, "Continuous integration"). Each finding is fixed as its own pull request (sections 1 to 5), and the issue is closed once every finding in it is fixed. **When the results come** (owner, 2026-12-28): GitHub starts a scheduled run when its own queue allows, never on the minute. From 2026-12-17 to 2026-12-28 the run started between 07:57 and 09:51 UTC, five to seven and a half hours after 02:17, and its last job ended about two hours later (before 2026-12-17 it started as late as 21:44 UTC). A run started by hand (workflow_dispatch) starts at once, and opens its own issues. **Who reads them, and when**: the project's scheduled task "Fix and close the nightly issues" reads the open nightly issues at 12:41 UTC (14:41 UTC+2), and again at 20:41 UTC (22:41 UTC+2) for a run that came later. It fixes the findings, merges once green and closes the issues the same day without the owner asking, and stays quiet when nothing is open.
3. **The figures refresh** (the same nightly run, job `figures-refresh`; Research 25 s5.4 and s5.8): a pull request "Figures read again, <day>" holds only evidence (the quotes, read times and fingerprints, the checked days and the log) for rows whose pages still show the value held. It merges by itself once verify, layout result and screens result are green, and nobody reviews it. A changed figure never merges by itself: it goes to the issue "Figures due for review" with its old and new numbers, and a pull request that adds the new dated value (keeping the old ones) merges only after the owner's yes in the thread. The job needs two repository settings on: Actions may create pull requests (Settings, Actions, General) and auto-merge (Settings, General).
4. **When a merge breaks `main` or the app** (a red check on `main` straight after it, such as the unit tests that run whole on `main` after every merge, or app.northstardust.studio failing after the deploy): revert that pull request at once with GitHub's Revert button (a new pull request that undoes it, merged once green, without asking the owner), so `main` and the app are back as they were; then fix the fault forward in a new pull request off the latest `main` (sections 1 to 5), which brings the change back with the fix. Tell the owner in one line what was reverted and why. A fault found later, by the nightly run, follows 6.2 instead, except a clash (below).
5. **Two changes that clash, found overnight** (since 2026-12-27 the layout check no longer runs again on `main` after each merge: on 2026-12-27 that repeat ran 19 times, held the one-at-a-time line about 5 hours and found nothing; the nightly run walks every row). Pull requests merge without taking `main`'s newest commits in (section 4), so two that pass alone can break a page together. When the nightly issue shows a finding that is new since the night before, read which merges of the day changed the page or part it names (`git log` of the day on the drawn files the row reads, AI 3 "Only the parts with work"). Where one merge alone brought it, it is that merge's fault: fix it forward as 6.2. Where it came from two merges together (each passed alone, and the finding needs both), revert the later one at once as 6.4 and bring it back with the fix in a new pull request off the latest `main`. Either way, tell the owner in one line in the morning summary.
6. **Finish**: close what the change finished (its issue, its thread), and leave nothing open that waits on no one.

## 7. Later, at the Beta

1. **The repository becomes private** when the Beta is published: GitHub Actions minutes are no longer free (2,000 a month on the Free plan), so review this process then with the owner (AI 3, "Continuous integration").
2. **It moves to the northstardust organisation** before the Beta: turn on GitHub's merge queue then, which tests each pull request on top of `main` and the ones ahead of it, so section 4 is done by GitHub (AI 3, "After main moves").
