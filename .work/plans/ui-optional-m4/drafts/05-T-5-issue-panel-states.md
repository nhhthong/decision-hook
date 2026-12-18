# T-5: Issue panel loading, empty and error states with retry

**Type:** feature
**Parent:** ui-optional-m4
**Requirements:** R3.2
**Blocked by:** T-2
**Status:** ready
**Tracker:** https://github.com/nhhthong/decision-hook/issues/53
**New infrastructure:** none
**Files:** app/src/frontend/index.jsx, app/src/frontend/states.jsx, app/src/frontend/project.jsx
**Proof:** `cd app && npm run lint && npm test` pass; on the dev site an issue with nothing recorded shows an empty text that says how to record one, a spinner shows while `list` is pending, and with `list` failing the panel shows an error with a Retry that recovers
**Step:**
**Base:**
**Baseline:**

**What to build:** The issue panel shows a spinner while loading, an empty text with how to record a decision, and an error with a Retry button. A failed dismiss, record or supersede shows an inline error and does not blank the panel. The state components are shared with the project page.

- [ ] Loading, empty and error states each show on the panel
- [ ] A failed action shows an inline error and keeps the panel
- [ ] The shared states component is used by both the panel and the project page

## Test plan (added by /dev:implement-ticket)

## Result
