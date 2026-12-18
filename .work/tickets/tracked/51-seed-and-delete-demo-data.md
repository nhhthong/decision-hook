# 51: Seed and delete demo data from the project page

**Type:** feature
**Parent:** ui-optional-m4
**Requirements:** R6.1
**Blocked by:** #50
**Status:** in-review
**Tracker:** https://github.com/nhhthong/decision-hook/issues/51
**New infrastructure:** scope `write:jira-work`
**Files:** app/manifest.yml, app/src/domain/demo.js, app/src/store/decisions.js, app/src/store/conflicts.js, app/src/store/dismissals.js, app/src/resolvers/index.js, app/src/frontend/project.jsx, app/test/demo.test.js
**Proof:** `cd app && npm test` passes the demo tests with a fake Jira; on the dev site, press Seed, the page lists the scripted decisions and at least one open conflict, JQL `labels = dh-demo` returns the demo issues; press Seed again, then Delete: no error, JQL returns 0
**Step:** close
**Base:** 4dc4197
**Baseline:** green (102 tests pass, lint clean)

**What to build:** Two buttons on the project page. Seed creates demo issues and comments in the project (label `dh-demo`) so that the demo script in spec section 2.4 can run: a decision comment, an issue that goes against a decision, and data for `check_against_decisions`. Delete removes everything labelled `dh-demo` and its stored rows. Both can run any number of times.

- [x] Seed twice gives the same set; Delete then Seed works; Delete on an empty site does nothing
- [x] Delete never touches an issue without the `dh-demo` label (DESIGN-1, DESIGN-2, DESIGN-8 stay)
- [x] Seeded decisions are English (D-10) and include a supersede pair and an issue that conflicts with an active decision
- [x] Decision rows and conflicts are written by the seed itself, because the issue and comment triggers use `ignoreSelf` (checked on dev)
- [x] Only a person who may create issues and comment in the project can seed

## Test plan (added by /dev:implement-ticket)

Tier: full
Seams: `seedDemo({ projectId, projectKey, accountId }, { jira, decisions, conflicts, dismissals })` and `deleteDemo({ projectId, projectKey }, { jira, decisions, conflicts, dismissals })` (jira is the person's client, with canCreateAndComment) in app/src/domain/demo.js, observed through fake Jira and fake in-memory stores (same style as check.test.js, overview.test.js)
Baseline: `cd app && npm test && npm run lint` at Base 4dc4197
Why full: Contained = no. It creates and deletes real Jira issues and deletes stored rows (severe: destroys data). Callers of what changes: the new store methods and jira client methods have no caller yet (`grep -rn "remove\|canCreateAndComment" app/src` shows only conflicts.remove in check.js:38 and dismiss.js:9, unchanged). The `ignoreSelf` claim is read from app/manifest.yml triggers `issue-check` and `decision-comment` (both `ignoreSelf: true`) and from check.js:10 / capture.js:6 (`selfGenerated` returns early).

| What | Kind | Proof | Expected value comes from |
|---|---|---|---|
| Seed creates 3 issues labelled `dh-demo` and 4 comments; decision rows are written by the seed through captureComment (4 rows: D1 active, D2 old superseded with supersededBy = D2 new id, D2 new active); row labels do not hold `dh-demo` | unit | `seed writes issues, comments, decision rows and a supersede pair` | ticket criteria; spec 2.4; D-10; supersede shape from supersede.js |
| The conflict issue gets exactly one open conflict row against the active REST decision, found by the real checkIssue and the real candidate rules; no other demo issue gets one | unit | `seed leaves one open conflict on the issue that goes against a decision` | ticket criterion (conflict on an active decision); ADR-0001 |
| Seed twice gives the same set (old demo issues deleted, then 3 new; row counts equal) | idempotency | `seeding twice leaves one set` | ticket criterion |
| Delete then seed works; delete on an empty site does nothing and calls no delete | unit | `delete then seed works`, `delete on an empty project does nothing` | ticket criterion |
| Delete touches only `dh-demo` data: an unlabelled DESIGN-1/2/8, an issue of another project and their decision, conflict, dismissal rows survive even when the search returns them | security | `delete never touches an issue without the label or another project` | ticket criterion; N-16 |
| Delete removes the stored decision, conflict and dismissal rows of the demo issues, and conflict rows of other issues that point to a deleted demo decision | unit | `delete removes the rows of the demo issues` | ticket criterion |
| A person without create and comment permission cannot seed: no issue is created, nothing deleted, nothing written | security | `seed refuses a person who may not create issues and comment` | ticket criterion; D-21 |
| A failing Jira create stops the seed with an error (no half-written decision rows for issues that were never created) | unit | `seed stops when Jira refuses an issue` | N-10 (null on 403) |

Not applicable:
- integration: the entity store (kvs) and Jira have no offline copy; the real calls are the live dev-site proof, which is NOT run here (no deploy without approval).
- api: resolvers `seed` and `unseed` only pass project and account from context to the domain function (same shape as resolvers/index.js `overview`).
- concurrency: two presses at once can leave a duplicate set; the next Seed or Delete removes it (shortcut written in code).
- e2e, contract, resilience, perf, load, stress, regression: no spec trigger.
Live, not run: ignoreSelf behaviour for asUser writes, JQL `labels = dh-demo`, scope upgrade (`forge install --upgrade --confirm-scopes`), resolver run time under 25 s.

## Result
Goal: Seed and Delete buttons on the project page make and remove `dh-demo` demo data, rerunnable (R6.1).

Changed: app/src/domain/demo.js (new: `seedDemo`, `deleteDemo`), app/src/handlers/jira.js (createIssue, addComment, findByLabel, deleteIssue, canCreateAndComment; 204 gives null), app/src/store/decisions.js and dismissals.js (`remove`), app/src/resolvers/index.js (`seedDemo`, `deleteDemo`), app/src/frontend/project.jsx (two buttons), app/manifest.yml (scope `write:jira-work`), app/test/demo.test.js (9 tests). conflicts.js needed no change (`remove` and `listForProject` exist).

How it works: Seed checks CREATE_ISSUES and ADD_COMMENTS in the project as the person, deletes the old demo set, then creates 3 issues (REST decision, webhook retry with a supersede pair, GraphQL issue that goes against REST) and 3 decision comments through Jira as the person. It stores the rows by calling `captureComment` and `checkIssue` itself, because both triggers have `ignoreSelf: true` (manifest) and both functions return on `selfGenerated` (capture.js:6, check.js:10). The supersede pair is written like supersede.js does. Rows leave out the `dh-demo` label so the label does not match every issue to every decision. Delete searches `labels = dh-demo`, then keeps only issues that carry the label and belong to the project, deletes them in Jira, then removes their decision, conflict and dismissal rows and conflicts of other issues that point to the deleted decisions.

Proof: `cd app && npm test && npm run lint` -> 111 pass, 0 fail (was 102), eslint clean; `forge lint` -> 0 errors, 1 approval (MAJOR_VERSION_RULE, "Change due to scope modification"). Mutations seen red: removing the label/project filter in delete fails the safety test; removing the cross-issue conflict cleanup fails the rows test. Verdict: NOT VERIFIED on the dev site (live proof not run, no deploy without approval); VERIFIED against fakes.

Live checks still owed (user approval): deploy needs `forge deploy -e development --approve MAJOR_VERSION_RULE`, then `forge install --upgrade --confirm-scopes -e development`. Then check: (1) asUser writes do not fire `issue-check` / `decision-comment` (ignoreSelf; if they do, `captureComment` would overwrite the rows with the raw labels incl. `dh-demo` and extra conflicts appear); (2) JQL `labels = dh-demo` returns the issues right after Seed and 0 after Delete (search index lag); (3) the project's create screen accepts labels and description; (4) resolver stays under 25 s; (5) Seed twice, Delete, Delete on empty; DESIGN-1, DESIGN-2, DESIGN-8 stay.

Decisions: Seed replaces the old set instead of skipping (heals a half-written seed, same set every time); Jira written as the person, not asApp (the app user may lack create rights; Jira enforces delete rights); the demo label is kept off decision rows. Rejected: skip when issues exist; asApp writes; changing candidates.js to ignore the label.
Known shortcuts: two presses at once can leave two sets (next Seed/Delete removes both); `findByLabel` reads the first 100 issues; dismissals of a real issue against a demo decision are not removed (their key holds the new demo decision id, so a later seed never meets them).
Applied: dev:test-plan, dev:test-tdd, dev:review-code (axes run inline by one reviewer: no subagent spawned; Standards, Spec, Impact, one Adversary lens; one Act-on fix: a secured issue left no decision row and the supersede wrote a partial row, now seed throws and a test covers it). skip: explore-why: no unclear code.
