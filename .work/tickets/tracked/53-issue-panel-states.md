# 53: Issue panel loading, empty and error states with retry

**Type:** feature
**Parent:** ui-optional-m4
**Requirements:** R3.2
**Blocked by:** #50
**Status:** in-review
**Tracker:** https://github.com/nhhthong/decision-hook/issues/53
**New infrastructure:** none
**Files:** app/src/frontend/index.jsx, app/src/frontend/states.jsx, app/src/frontend/project.jsx
**Proof:** `cd app && npm run lint && npm test` pass; on the dev site an issue with nothing recorded shows an empty text that says how to record one, a spinner shows while `list` is pending, and with `list` failing the panel shows an error with a Retry that recovers
**Step:** deliver
**Base:** e5cfd9f
**Baseline:**

**What to build:** The issue panel shows a spinner while loading, an empty text with how to record a decision, and an error with a Retry button. A failed dismiss, record or supersede shows an inline error and does not blank the panel. The state components are shared with the project page.

- [x] Loading, empty and error states each show on the panel
- [x] A failed action shows an inline error and keeps the panel
- [x] The shared states component is used by both the panel and the project page

## Test plan (added by /dev:implement-ticket)

Tier: check
Proof: `cd app && npm test && npm run lint` exits 0, and `forge lint` passes
Why check: Seen yes (a wrong state shows on the first look at the panel); undone by code alone yes (frontend only, nothing stored, no resolver or manifest change; callers of the new file: only index.jsx and project.jsx, `grep -rn states.jsx app/src` finds nothing else); contained yes (resolvers `list`/`dismiss`/`record`/`supersede` untouched; seed/delete and the LLM switch keep their code). The repo has no frontend test harness (jsx cannot load under `node --test`), so no test is written: moving state logic into a pure function would not remove real duplication (the states are markup).
Criteria to proof: loading, empty, error with Retry and failed-action-keeps-panel are proven by a read of the diff (level 3) and by the live dev-site check below, which is NOT run here (deploys need the user's approval).
Live check (user, after an approved dev deploy): spinner while `list` is pending; an issue with no decision shows the empty text; with `list` failing the panel shows the error and Retry recovers; a failing `dismiss` shows an inline error and keeps the panel.

## Result

Goal: the issue panel shows loading, empty and error states with Retry; a failed dismiss keeps the panel; the state components are shared with the project page.

Changed: new `app/src/frontend/states.jsx` (`Loading`, `EmptyState`, `ErrorState` with optional Retry). `index.jsx`: Spinner while `list` is pending, `ErrorState` with Retry (`load` re-invokes `list`), failed `dismiss` now sets an inline `ErrorState` and keeps the panel (before: it replaced the whole panel with a text); empty text kept, now `EmptyState`. `project.jsx`: its loading, error, refresh-error and empty section texts use the shared components, same wording. Record and supersede failures already show an inline `ErrorMessage` inside `DecisionForm` and keep the panel; unchanged. Seed/delete and the LLM switch untouched.

Proof: `cd app && npm test` -> `ℹ tests 128 / ℹ pass 128 / ℹ fail 0`; `cd app && npm run lint` -> exit 0, no output. `eslint --rule no-undef` on src/frontend -> clean. `forge lint` (in app/) -> `0 errors, 0 warnings, 1 approval` (MAJOR_VERSION_RULE, from the llm module, pre-existing per N-22; not caused by this ticket). Verdict: INCONCLUSIVE for the live criteria: the live dev-site proof is NOT run (deploy needs approval). Read of the diff only (level 3).

Live check to do after an approved deploy: spinner while `list` pending; empty text on an issue with nothing recorded; with `list` failing, error plus Retry recovers; failing `dismiss` shows the inline error and keeps the panel; project page states look as before.

ASK: tier -> check (no frontend harness; markup-only states, nothing to extract as a pure function).
Applied: dev:test-plan; forge ui-kit docs (Spinner, SectionMessage, Button); skip: baseline: tier check; skip: review: tier check.
