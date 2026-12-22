# T-9: Parent epic and linked issues

**Tracker:** #115
**Type:** feature
**Parent:** decision-flow-v2
**Requirements:** R2.1
**Blocked by:** T-3
**Status:** ready
**New infrastructure:** none
**Files:** app/src/domain/check.js, app/src/handlers/jira.js, app/test/check.test.js
**Proof:** on dev, a child ticket 'Add Mongo cache layer' gets a warning from its epic's 'not MongoDB' decision
**Step:**
**Base:**
**Baseline:**

**What to build:** Decisions taken on a ticket's parent epic or on directly linked issues are always considered for that ticket.

- [ ] Decisions on the parent epic and on directly linked issues (one level) join the candidates
- [ ] Linked issues the viewer cannot see are left out
- [ ] The candidate cap of 20 still holds

## Test plan (added by /dev:implement-ticket)

## Result
