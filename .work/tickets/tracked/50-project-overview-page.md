# 50: Project overview page with decisions, open conflicts and supersede history

**Type:** feature
**Parent:** ui-optional-m4
**Requirements:** R3.1, R3.2
**Blocked by:** None (can start immediately)
**Status:** in-review
**Tracker:** https://github.com/nhhthong/decision-hook/issues/50
**New infrastructure:** `jira:projectPage` module and an index by project on the `conflict` entity
**Files:** app/manifest.yml, app/src/frontend/project.jsx, app/src/domain/overview.js, app/src/store/conflicts.js, app/src/resolvers/index.js, app/test/overview.test.js
**Proof:** `cd app && npm test && npm run lint` pass; on the dev site the Decision Hook page under project DESIGN shows the three lists, an empty message on a project with nothing, a spinner while loading, and an error with a retry on failure
**Step:** deliver
**Base:** bacad3c
**Baseline:** green (npm test 94 pass, npm run lint clean)

**What to build:** A person opens the Decision Hook page of a Jira project and sees its decisions (newest first), the open conflicts (issue and decision), and the supersede history (a superseded decision shows what replaced it). The page has loading, empty and error states.

- [x] Decisions of the project are listed, each with its reason, date and source issue
- [x] An open conflict is listed; a dismissed one ("Not a conflict", D-19) is not
- [x] A superseded decision shows what replaced it
- [x] A decision whose source comment is restricted or whose issue is secured is not listed (D-6, D-20)
- [x] Empty project shows an empty message; a failing read shows an error with a retry and does not blank the page
- [x] The page reads Jira as the person (D-20) and reuses the existing list and visibility code

## Test plan (added by /dev:implement-ticket)

Tier: full
Seams: `projectOverview({ projectId }, { decisions, conflicts, dismissals, jira })` in app/src/domain/overview.js (the function the new `overview` resolver calls with `jiraAsUser`); `forge lint` for the manifest.
Baseline: `cd app && npm test && npm run lint` at bacad3c: green (94 pass, lint clean)

Why full: a visibility and privacy boundary (D-6, D-20): the page lists stored text and issue keys to a person, so a leak is silent and cannot be undone. Not contained: a new module, a new index and a new stored-data read path.

| What | Kind | Proof | Expected value comes from |
|---|---|---|---|
| Decisions newest first with reason, date, source issue; superseded ones go to history and show what replaced them | unit | `overview.test.js`: decisions list and history | ticket criteria 1 and 3; `formatDecisions` shape in list.test.js |
| Open conflict listed with issue and decision; dismissed one (D-19) and one whose decision is no longer active are not | unit | `overview.test.js`: conflicts | ticket criterion 2; panel.test.js cases |
| Source comment restricted or issue secured, moved or unreadable: decision and conflict left out; a conflict whose own issue is secured is left out | security | `overview.test.js`: one test per leak path, red first | D-6, D-20, ticket criterion 4 |
| A failing Jira read hides that item only, the page still answers | resilience | `overview.test.js`: rejected getIssue | list.js behaviour (a source that cannot be checked is left out) |
| Empty project returns empty lists | unit | `overview.test.js`: empty | ticket criterion 5 |
| Page reads Jira as the person | covered by review of resolver wiring (`jiraAsUser` passed) | `grep jiraAsUser app/src/resolvers/index.js` | D-20, ticket criterion 6 |
| Manifest valid: `jira:projectPage`, resource, index `by-project` on `conflict`, function keys <= 23 chars | smoke | `forge lint` exits 0 | N-7, Forge manifest guide |
| Loading, empty, error with retry in UI | not testable offline | live dev-site check, NOT run (needs deploy approval) | ticket Proof line |

Not applicable:
- integration: the stores are thin kvs wrappers with no logic of their own; a real Forge storage is not available offline.
- api: the resolver is one line over `projectOverview`; no resolver test exists in the repo.
- e2e, contract, idempotency, concurrency, perf, load, stress: read-only page, no spec number, no second writer.

## Result

Goal: Decision Hook project page lists decisions, open conflicts and supersede history, with loading, empty and error states.
Changed: `jira:projectPage` module (resource `project`), index `by-project` on `conflict`, `conflictStore.listForProject`, `projectOverview` (app/src/domain/overview.js), resolver `overview` (jiraAsUser), app/src/frontend/project.jsx, app/test/overview.test.js (8 tests). Commit on feature/E4_50_project-overview-page (`git log --grep '#50'`).
Proof: `cd app && npm test && npm run lint` -> `ℹ tests 102 / ℹ pass 102 / ℹ fail 0`, lint clean; `forge lint` -> `No issues found.` Mutation check: removing the conflict-issue visibility, the dismissal check, the active check or the decision-source check each turned a test red.
Verdict: INCONCLUSIVE for the live part. The dev-site check (three lists under DESIGN, empty message, spinner, error and retry) is NOT run: it needs `forge deploy` (user approval) and the `by-project` index ACTIVE.
Review (dev:review-code, tier full): Standards, Spec, Impact, 2 Adversary.
- Fixed: dismissed/stale conflict rows used up the 30-row cap before dismissal was checked (Impact, Adversary failure); now dismissals and active status are checked first (store reads), the cap applies to open ones; test added. React keys could collide (Standards); keys now carry the index.
- Dismissed: a corrupt row with no `createdAt` rejects the call (Adversary inputs and failure): current writers always set it, and list.js:8 already assumed it. A failing store read rejects the whole call (Adversary failure): the ticket asks for an error with a retry, which is what the page shows. Duplicate cascade with panel.js (Standards): different error handling, left alone (surgical).
- Noted: more than 20 visible decisions are cut and an older superseded one can then show "another decision" as replacement (Spec): the `incomplete` banner is the signal. Up to about 170 Jira reads in one call on a large project (Impact). No resolver, store or manifest test exists in the repo.
- Door: `by-project` index is one-way once in staging or production; after deploy wait for `forge storage entities indexes list -e development` to show ACTIVE before installing.
ASK: how to show supersede history -> a separate list of superseded decisions with "Superseded by"; Decisions lists active ones only.
Applied: dev:test-plan, dev:test-tdd, dev:review-code (dev:review-impact via the Impact axis).
