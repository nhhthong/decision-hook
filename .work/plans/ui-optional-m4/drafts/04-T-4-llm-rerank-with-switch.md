# T-4: Optional LLM re-score of conflict candidates, with a switch and rules fallback

**Type:** feature
**Parent:** ui-optional-m4
**Requirements:** R7.1, R7.2
**Blocked by:** T-2
**Status:** ready
**Tracker:** https://github.com/nhhthong/decision-hook/issues/52
**New infrastructure:** `llm` module (`main-llm`, model `claude`) and package `@forge/llm`
**Files:** app/manifest.yml, app/package.json, app/src/domain/rerank.js, app/src/domain/check.js, app/src/handlers/issue.js, app/src/store/settings.js, app/src/resolvers/index.js, app/src/frontend/project.jsx, app/test/rerank.test.js, app/test/check.test.js
**Proof:** `cd app && npm test` passes: switch off makes no LLM call and gives today's result; an LLM that throws, times out, returns bad JSON or unknown ids gives exactly the rules result; on the dev site with the switch on and no payment method the panel still shows the rules conflicts and the log shows the LLM failure
**Step:**
**Base:**
**Baseline:**

**What to build:** A switch on the project page (default off). When on, the three rule candidates of an issue check are scored by the Forge LLM; the model may drop a candidate it judges not conflicting and never adds one. Off, or any failure, gives the rules result.

- [ ] Only the three rule candidates are sent; the viewer never sees model text, only the kept decisions
- [ ] One call per issue check with a hard timeout
- [ ] The switch is per site and default off
- [ ] After the user adds a payment method (O-8) the same edit logs a successful call and the kept order follows the model
- [ ] `@forge/llm` works from the trigger function, not only a resolver (checked on dev)

## Test plan (added by /dev:implement-ticket)

## Result
