# T-1: Done tickets are not checked

**Tracker:** #107
**Type:** feature
**Parent:** decision-flow-v2
**Requirements:** R2.1, R2.2
**Blocked by:** None (can start immediately)
**Status:** ready
**New infrastructure:** none
**Files:** app/src/domain/check.js, app/src/domain/capture.js, app/src/domain/record.js, app/src/handlers/jira.js, app/test/check.test.js, app/test/capture.test.js
**Proof:** cd app && npm test; on dev, a Done ticket that contradicts a decision shows no warning
**Step:**
**Base:**
**Baseline:**

**What to build:** Every decision path (comment, Rovo, MCP, future suggestion approval) saves through one shared, idempotent save function, and a ticket whose statusCategory is Done is never checked for conflicts.

- [ ] One shared save function used by comment capture, the Rovo action and MCP; saving the same comment id twice gives one row
- [ ] `status` is in the checked fields and in the Jira issue read
- [ ] A ticket with statusCategory Done is not checked and its LLM is not called
- [ ] Moving a ticket to Done removes its open conflict rows; reopening it checks it again
- [ ] Existing tests still pass

## Test plan (added by /dev:implement-ticket)

## Result
