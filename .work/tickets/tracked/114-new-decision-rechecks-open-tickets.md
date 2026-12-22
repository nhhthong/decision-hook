# 114: New decision re-checks open tickets

**Type:** feature
**Parent:** decision-flow-v2
**Requirements:** R2.1, R2.2
**Blocked by:** #109
**Status:** done
**Tracker:** https://github.com/nhhthong/decision-hook/issues/114
**New infrastructure:** Forge async events queue `recheck` and consumer `recheck-consumer` (function `on-recheck`, timeout 300 s)
**Files:** app/manifest.yml, app/src/handlers/recheck.js, app/src/domain/recheck.js, app/src/handlers/jira.js, app/src/handlers/llm.js, app/src/domain/rerank.js, app/test/recheck.test.js
**Proof:** on dev a backlog ticket created before a decision gets a warning after the decision is saved
**Step:** close
**Base:** bc98b38
**Baseline:** green: 203 pass

**What to build:** A decision that is saved goes back over the open tickets of its project, so a ticket made before the decision still gets its warning.

- [x] Saving a decision queues a re-check job
- [x] The job finds open tickets with JQL `statusCategory != Done` and the decision's labels, components or keyword prefixes
- [x] Tickets are judged in one LLM call per batch of 10 under the per-site counter
- [x] Secured issues are left out before anything goes to the LLM (D-6)
- [x] Dismissed pairs stay dismissed (D-8)

## Test plan (added by /dev:implement-ticket)

Tier full. `cd app && npm test` (recheck.test.js), `npm run lint`. On dev: create DESIGN-108 "Cache user sessions in Memcached", then save a decision "Use Redis, not Memcached, for user session caching": DESIGN-108 gets the warning.

## Result

Goal: a new decision warns open tickets that already go against it.
Changed: `domain/recheck.js` (JQL, `scoreTickets`, `recheckDecision`), `handlers/recheck.js` (queue push, consumer), `searchIssues` in `handlers/jira.js`, `judgeTickets` in `handlers/llm.js`; `rerank.js` exports `SCORE_TOOL`, `parseScores`, `startTimer` for reuse; `recheck` dependency on capture, approve suggestion, supersede, record (Rovo and MCP-approved) and the two resolvers; manifest consumer and function.
Proof: `cd app && npm test` 214 pass at this commit, lint clean. Dev (app 4.14.0): after the decision on DESIGN-93, logs "LLM re-check kept 1 of 10 tickets" and "kept 0 of 5 tickets"; DESIGN-108 shows the decision as a possible conflict. VERIFIED.
Known limit: JQL returns at most 50 tickets per job; a failed or over-budget batch stores nothing (fail closed, no keyword fallback). Decision: D-61, D-62.
