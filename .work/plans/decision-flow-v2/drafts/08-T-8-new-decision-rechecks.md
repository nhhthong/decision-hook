# T-8: New decision re-checks open tickets

**Tracker:** #114
**Type:** feature
**Parent:** decision-flow-v2
**Requirements:** R2.1, R2.2
**Blocked by:** T-1, T-3
**Status:** ready
**New infrastructure:** Forge async events queue and consumer
**Files:** app/manifest.yml, app/src/handlers/recheck.js, app/src/domain/recheck.js, app/src/handlers/jira.js, app/test/recheck.test.js
**Proof:** on dev, a backlog ticket created before a decision gets a warning after the decision is saved
**Step:**
**Base:**
**Baseline:**

**What to build:** When a decision is saved, tickets that are already open and go against it get a warning, not only tickets created or edited later.

- [ ] Saving a decision queues a re-check job
- [ ] The job finds open tickets with JQL statusCategory != Done and the decision's labels or keywords
- [ ] Tickets are judged in one LLM call per batch under the per-site counter
- [ ] Secured issues are left out before anything is sent to the LLM (D-6)
- [ ] Dismissed pairs stay dismissed (D-8)

## Test plan (added by /dev:implement-ticket)

## Result
