# 72: Move the Decision Hook panel to jira:issueContext so it shows by itself

**Type:** feature
**Parent:** submission-m5-m7
**Requirements:** R2.2
**Blocked by:** None (can start immediately)
**Status:** ready
**Tracker:** https://github.com/nhhthong/decision-hook/issues/72
**New infrastructure:** none
**Files:** app/manifest.yml, app/src/frontend/index.jsx
**Proof:** On the dev site a new DESIGN issue shows the Decision Hook panel in the right column without pressing Apps, with the decisions, the conflict warning and the Not a conflict button working as before; `cd app && npm test && npm run lint && forge lint` pass
**Step:**
**Base:**
**Baseline:**

**What to build:** the Decision Hook panel shows on every DESIGN issue by itself, as a collapsible panel in the right-hand column of the issue view (`jira:issueContext`), instead of behind the Apps button (`jira:issuePanel`, N-5). A judge who installs the app sees it without any extra click (D-37, O-9).

- [ ] `jira:issueContext` replaces `jira:issuePanel` in the manifest (same resource and resolver); `forge lint` reports no new approval beyond the expected ones
- [ ] The panel fits the narrow right column: no horizontal scroll, states (loading, empty, error) still readable
- [ ] The panel shows on a fresh issue for a user who did not press Apps, and for a user without edit permission on the issue (viewer), or the limit is recorded as a N-n line
- [ ] N-5 and the README line about the Apps button are updated
- [ ] The deploy is a minor version (no scope change) or the user is told it is major before it runs

## Test plan (added by /dev:implement-ticket)

## Result
