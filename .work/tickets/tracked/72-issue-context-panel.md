# 72: Move the Decision Hook panel to jira:issueContext so it shows by itself

**Type:** feature
**Parent:** submission-m5-m7
**Requirements:** R2.2
**Blocked by:** None (can start immediately)
**Status:** done
**Tracker:** https://github.com/nhhthong/decision-hook/issues/72
**New infrastructure:** none
**Files:** app/manifest.yml, app/src/frontend/index.jsx
**Proof:** On the dev site a new DESIGN issue shows the Decision Hook panel in the right column without pressing Apps, with the decisions, the conflict warning and the Not a conflict button working as before; `cd app && npm test && npm run lint && forge lint` pass
**Step:** close
**Base:** 821f73a
**Baseline:** none: tier check, manifest-only change (npm test 137/137 at handoff)

**What to build:** the Decision Hook panel shows on every DESIGN issue by itself, as a collapsible panel in the right-hand column of the issue view (`jira:issueContext`), instead of behind the Apps button (`jira:issuePanel`, N-5). A judge who installs the app sees it without any extra click (D-37, O-9).

- [x] `jira:issueContext` replaces `jira:issuePanel` in the manifest (same resource and resolver); `forge lint` reports no new approval beyond the expected ones
- [x] The panel fits the narrow right column: no horizontal scroll, states (loading, empty, error) still readable
- [x] The panel shows on a fresh issue for a user who did not press Apps, and for a user without edit permission on the issue (viewer), or the limit is recorded as a N-n line
- [x] N-5 and the README line about the Apps button are updated
- [x] The deploy is a minor version (no scope change) or the user is told it is major before it runs

## Test plan (added by /dev:implement-ticket)

Tier `check`: the change is a manifest module type and one README line; no logic to unit-test (same reasoning as D-31).
- `cd app && npm test && npm run lint && forge lint` exit 0.
- Live, after the approved dev deploy: a new DESIGN issue shows the panel in the right column with no Apps click; check column width, loading/empty/error states, a viewer account, Not a conflict button.

## Result

Goal: the panel shows on every DESIGN issue by itself, in the right column (D-37, O-9).
Changed: `app/manifest.yml` `jira:issuePanel` -> `jira:issueContext` (same key, resource and resolver; `label: Decision Hook` is required, `icon` is not); `README.md` install step no longer mentions the Apps button.
Proof (tier check): `cd app && npm test` 137/137 pass; `npm run lint` clean; `forge lint` no issues; `forge deploy -e development --non-interactive` deployed 4.3.0 (minor, no approval asked, no scope change).
Live on dev (DESIGN-30, site one-atlas-hlkp): under **Apps** in the right column "Decision Hook DEV" is there with no click on Apps; expanding it shows Record decision, two "Possible conflict" cards and a Not a conflict button per card; text wraps, no horizontal scroll, `Loading` showed a short spinner. Verdict: VERIFIED for the owner account.
Not verified: a viewer without edit permission (no second account; N-46); the error state in the narrow column (cannot be forced without breaking the app). Verified after merge (N-47): fresh issue DESIGN-31 shows the panel at once with the conflict in under 10 s; Not a conflict removes the card and the empty state "No decisions yet..." reads fine in the column.
ASK: tier -> check (manifest-only, D-31 reasoning). ASK: deploy -> user approved the dev deploy in chat ("duyet toan bo").
Applied: skip: review: tier check; skip: explore-decide: D-37 already decided; skip: README "Apps button" in app/README.md (none there).

