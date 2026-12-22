# 109: Forge LLM always judges conflicts

**Type:** feature
**Parent:** decision-flow-v2
**Requirements:** R7.1, R7.2
**Blocked by:** #107
**Status:** done
**Tracker:** https://github.com/nhhthong/decision-hook/issues/109
**New infrastructure:** per-site hourly LLM call counter in app storage
**Files:** app/src/domain/rerank.js, app/src/domain/candidates.js, app/src/domain/check.js, app/src/domain/panel.js, app/src/domain/switch.js (deleted), app/src/store/settings.js (deleted), app/src/store/llmBudget.js, app/src/resolvers/index.js, app/src/frontend/project.jsx, app/src/frontend/index.jsx, app/src/handlers/issue.js, app/manifest.yml, app/test/rerank.test.js, app/test/switch.test.js (deleted), app/test/check.test.js, app/test/panel.test.js, app/test/llmBudget.test.js
**Proof:** cd app && npm test; on dev, an edit is judged by the LLM with no switch, and a forced quota shows at most 3 warnings marked unverified
**Step:** close
**Base:** c50f434
**Baseline:** green (cd app && npm test: 163 pass; npm run lint clean)

**What to build:** The LLM switch is gone: Forge LLM judges every conflict check on a ticket that is not Done, within a per-site budget, and falls back to the rules when it cannot answer.

- [x] The switch, its resolvers, its setting and its UI are removed
- [x] Rules pass up to 20 ranked candidates; the output token budget grows with the candidate count
- [x] A per-site counter allows 100 LLM calls per hour; retries count
- [x] On error, timeout, 429 or an exhausted counter, at most 3 ranked warnings are kept and marked unverified on the panel
- [x] Decisions the viewer may not see are never sent (D-42)

## Test plan (added by /dev:implement-ticket)

Tier: full (spends the developer's money, sends decision text to a model, changes which conflicts are stored).
Seams: `rerank(issue, candidates, { visible, chat, timeoutMs, budget })` returns `{ found, verified }`; `checkIssue` stores `unverified` on rows; `panelData` passes it on; `llmBudget.take()` (hour counter over kvs, tested with a fake kvs as dismissals.test.js does).
Baseline: `cd app && npm test && npm run lint` at c50f434: green, 163 pass.

## Result

Goal: the LLM judges every conflict check with no switch, within an hourly budget, with a labelled fallback.
Changed: switch and settings removed; up to 20 candidates; `llmBudget` (100 calls per hour per site, ttl 2 hours); fallback of at most 3 rule matches stored with `unverified`; panel text "Not checked by the AI".
Proof: `cd app && npm test` 182 pass, `npm run lint` clean. On dev (app 4.10.0): an edit of DESIGN-93 logged "LLM re-score kept 0 of 1 candidates" with no switch; seed conflicts (rule-only) show "Not checked by the AI: matched by keywords only." on DESIGN-97. VERIFIED. The quota path (429 or used-up budget) is covered by unit tests only: NOT VERIFIED on dev.
Decisions: D-54, D-55 in notes. Applied: dev:test-plan, dev:test-tdd, dev:review-code (run inline, no subagents).
