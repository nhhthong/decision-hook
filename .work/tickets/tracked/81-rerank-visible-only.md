# 81: Keep decisions the viewer cannot see out of the LLM re-score (N-24, D-42)

**Type:** bug
**Parent:** submission-m5-m7
**Requirements:** R7.1
**Blocked by:** None (can start immediately)
**Status:** done
**Tracker:** https://github.com/nhhthong/decision-hook/issues/81
**New infrastructure:** none
**Files:** app/src/domain/rerank.js, app/src/domain/check.js, app/src/handlers/issue.js, app/test/rerank.test.js, app/test/check.test.js
**Proof:** `cd app && npm test && npm run lint && forge lint` pass; on dev a decision whose comment was restricted after capture is not sent to the model (log line, no call)
**Step:** close
**Base:** ec57b42
**Baseline:** green: npm test 137/137

**What to build:** the LLM re-score must not send the text of a decision whose source comment or issue is no longer visible (D-6). Replaces D-41.

- [x] A candidate that `sourceVisible` rejects is not sent to the model and not returned
- [x] A visibility check that fails counts as not visible
- [x] No visible candidate means no model call; switch off reads no visibility
- [x] Verified live on dev with a comment restricted after capture

## Test plan (added by /dev:implement-ticket)

Tier light: 4 new tests in `rerank.test.js` (hidden candidate not sent and not returned; a throwing check counts as hidden; nothing visible, no call; switch off, no visibility read) written red first, plus the changed `check.test.js` assertion for `projectId`. Live: control and restricted run on dev.

## Result

Goal: close the second half of N-24 before the install link exists.
Changed: `rerank()` takes a required `visible` dep and filters after the switch check; `checkIssue` passes `projectId`; the handler binds `sourceVisible`; a count-only log line ("left out N of M candidates the viewer cannot see").
Proof: `npm test` 141/141 (4 red first, then green), `npm run lint` clean, `forge lint` clean; dev 4.5.0: control run logged "kept 0 of 2 candidates", restricted run logged "left out 1 of 1 candidates the viewer cannot see" (N-51). Verdict: VERIFIED.
Decisions: D-42 (replaces D-41). Review: own diff read against the criteria; nothing to fix. No scope change.
Not covered: the check-to-call window of a few hundred ms; the user-visible card text of an already stored conflict is filtered by the panel as before.
Applied: dev:test-tdd, dev:test-plan, skip: review-code: tier light.
