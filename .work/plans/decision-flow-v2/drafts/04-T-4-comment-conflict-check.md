# T-4: New comments trigger a conflict check

**Tracker:** #110
**Type:** feature
**Parent:** decision-flow-v2
**Requirements:** R2.1
**Blocked by:** T-3
**Status:** ready
**New infrastructure:** none
**Files:** app/src/domain/check.js, app/src/handlers/comment.js, app/test/check.test.js
**Proof:** cd app && npm test: six 'LGTM' comments cost 0 LLM calls; a comment proposing GraphQL raises a warning
**Step:**
**Base:**
**Baseline:**

**What to build:** A new comment on a ticket that is not Done is checked against active decisions, but only when it is about one of them, so chatter costs nothing.

- [ ] A comment is checked only when it shares at least 2 keywords with a candidate decision
- [ ] A hash of the text and candidate ids skips a repeat LLM call when nothing changed
- [ ] Comments on Done tickets are not checked
- [ ] Restricted comments are never sent to the LLM (D-6)

## Test plan (added by /dev:implement-ticket)

## Result
