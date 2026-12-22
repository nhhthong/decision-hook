# T-6: LLM extracts suggested decisions

**Tracker:** #112
**Type:** feature
**Parent:** decision-flow-v2
**Requirements:** R1.1
**Blocked by:** T-3, T-5
**Status:** ready
**New infrastructure:** none
**Files:** app/src/domain/extract.js, app/src/domain/suggest.js, app/test/extract.test.js
**Proof:** node app/scripts/score-seed.js with the LLM on dev: extraction precision and recall versus the rules baseline
**Step:**
**Base:**
**Baseline:**

**What to build:** Forge LLM reads a cue comment and proposes the decision text and reason, so suggestions are cleaner than the raw comment.

- [ ] Only cue comments reach the LLM, under the shared per-site counter
- [ ] The LLM returns decision text, reason and a not-a-decision answer; a not-a-decision answer creates no suggestion
- [ ] On error or quota the rules-only suggestion is kept
- [ ] The seed-v2 score with the LLM is reported next to the rules baseline

## Test plan (added by /dev:implement-ticket)

## Result
