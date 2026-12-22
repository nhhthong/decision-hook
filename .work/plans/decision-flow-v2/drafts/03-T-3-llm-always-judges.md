# T-3: Forge LLM always judges conflicts

**Tracker:** #109
**Type:** feature
**Parent:** decision-flow-v2
**Requirements:** R7.1, R7.2
**Blocked by:** T-1
**Status:** ready
**New infrastructure:** per-site hourly LLM call counter in app storage
**Files:** app/src/domain/rerank.js, app/src/domain/candidates.js, app/src/domain/switch.js, app/src/store/settings.js, app/src/resolvers/index.js, app/src/frontend/project.jsx, app/src/handlers/issue.js, app/test/rerank.test.js, app/test/switch.test.js
**Proof:** cd app && npm test; on dev, an edit is judged by the LLM with no switch, and a forced quota shows at most 3 warnings marked unverified
**Step:**
**Base:**
**Baseline:**

**What to build:** The LLM switch is gone: Forge LLM judges every conflict check on a ticket that is not Done, within a per-site budget, and falls back to the rules when it cannot answer.

- [ ] The switch, its resolvers, its setting and its UI are removed
- [ ] Rules pass up to 20 ranked candidates; the output token budget grows with the candidate count
- [ ] A per-site counter allows 100 LLM calls per hour; retries count
- [ ] On error, timeout, 429 or an exhausted counter, at most 3 ranked warnings are kept and marked unverified on the panel
- [ ] Decisions the viewer may not see are never sent (D-42)

## Test plan (added by /dev:implement-ticket)

## Result
