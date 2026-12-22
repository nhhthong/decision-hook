# T-11: Retire and still valid?

**Tracker:** #117
**Type:** feature
**Parent:** decision-flow-v2
**Requirements:** R1.3, R2.3
**Blocked by:** None (can start immediately)
**Status:** ready
**New infrastructure:** none
**Files:** app/src/domain/retire.js, app/src/resolvers/index.js, app/src/frontend/index.jsx, app/src/frontend/project.jsx, app/test/retire.test.js
**Proof:** cd app && npm test; on dev, Retire removes a decision from conflict checks and keeps it in history
**Step:**
**Base:**
**Baseline:**

**What to build:** A person can withdraw an outdated decision without a replacement, and the app asks 'Still valid?' when a decision is often dismissed.

- [ ] Retire marks an active decision retired; it leaves conflict checks and stays in history (D-9)
- [ ] Only a person who may comment on the decision's issue can retire it
- [ ] After Not a conflict on 3 or more tickets the decision shows 'Still valid?' with Retire

## Test plan (added by /dev:implement-ticket)

## Result
