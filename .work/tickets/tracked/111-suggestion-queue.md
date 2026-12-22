# 111: Suggestion queue

**Type:** feature
**Parent:** decision-flow-v2
**Requirements:** R1.1, R1.3, R3.1
**Blocked by:** #107
**Status:** in-review
**Tracker:** https://github.com/nhhthong/decision-hook/issues/111
**New infrastructure:** suggestion custom entity
**Files:** app/manifest.yml, app/src/store/suggestions.js, app/src/domain/suggest.js, app/src/domain/capture.js, app/src/domain/panel.js, app/src/domain/overview.js, app/src/domain/demo.js, app/src/handlers/comment.js, app/src/resolvers/index.js, app/src/frontend/index.jsx, app/src/frontend/project.jsx, app/test/suggest.test.js
**Proof:** cd app && npm test; on dev, a comment 'We decided to use REST' shows a pending suggestion that Approve turns into a decision
**Step:** review
**Base:** 7c6dea7
**Baseline:** green: 168 pass (after #109)

**What to build:** A comment with an English decision cue becomes a pending suggestion that a person approves or rejects on the issue panel or the project page.

- [x] The suggestion entity schema is designed once and documented in the PR (attributes cannot be removed after deploy)
- [x] An English cue comment creates one pending suggestion from the rules alone, idempotent per comment id
- [x] Approve and Reject work on the panel and the project page for a person who may comment on the issue (D-21)
- [x] Suggestions from restricted comments or secured issues are never created or shown (D-6, D-42)
- [x] An approved suggestion is saved through the shared save function

## Test plan (added by /dev:implement-ticket)

Tier: full. `cd app && npm test` (test/suggest.test.js, plus fakes in demo, overview, panel, visible tests) and `npm run lint`. On dev: comment "We decided to use REST", panel shows Approve/Reject, Approve gives a decision; Reject keeps the row; project page lists the suggestion.

Schema (documented once, attributes cannot be removed): entity `suggestion`, key = comment id, attributes `issueId, issueKey, projectId, commentId, text, authorId, status, createdAt` (all string), indexes `by-issue` (partition issueId, range createdAt) and `by-project` (partition projectId, range createdAt). `status` is `pending` or `rejected`; an approved row is deleted.

## Result
