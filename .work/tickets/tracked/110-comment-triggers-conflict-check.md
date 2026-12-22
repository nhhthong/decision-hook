# 110: New comments trigger a conflict check

**Type:** feature
**Parent:** decision-flow-v2
**Requirements:** R2.1
**Blocked by:** #109
**Status:** done
**Tracker:** https://github.com/nhhthong/decision-hook/issues/110
**New infrastructure:** none
**Files:** app/src/domain/check.js, app/src/handlers/comment.js, app/src/handlers/llm.js, app/src/store/checked.js, app/manifest.yml, app/test/check.test.js
**Proof:** cd app && npm test: six LGTM comments cost 0 LLM calls; a comment proposing GraphQL raises a warning
**Step:** close
**Base:** c8bd352
**Baseline:** green: 182 pass

**What to build:** A new comment on a ticket that is not Done is checked against active decisions, but only when it is about one of them, so chatter costs nothing.

- [x] A comment is checked only when it shares at least 2 keywords with a candidate decision
- [x] A hash of the text and candidate ids skips a repeat LLM call when nothing changed
- [x] Comments on Done tickets are not checked
- [x] Restricted comments are never sent to the LLM (D-6)

## Test plan (added by /dev:implement-ticket)

Tier full. `cd app && npm test` (check.test.js checkComment cases, comment.test.js handler retry), `npm run lint`. On dev: LGTM comments make no call; a comment proposing GraphQL on DESIGN-99 gives a warning.

## Result

Goal: a comment about a decision is checked by the LLM, chatter is not.
Changed: `checkComment` and second trigger `comment-check`; `checked` store (hash, ttl 1 day); shared `handlers/llm.js` for the two model steps; `storeFound` shared with the ticket check.
Proof: `cd app && npm test` 203 pass, lint clean. Dev (app 4.11.0): a comment "Let's switch the public partner API to GraphQL instead of REST." on DESIGN-99 logged "LLM re-score kept 1 of 2 candidates" and the REST decision shows as a possible conflict; the three LGTM and thanks comments on the same ticket made no model call (no extra re-score lines). VERIFIED.
Known limit: the hash is not used for ticket edits (reopening a Done ticket must check again). A comment never removes a conflict; the next ticket edit does. Decision: D-58.
