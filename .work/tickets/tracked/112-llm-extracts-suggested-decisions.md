# 112: LLM extracts suggested decisions

**Type:** feature
**Parent:** decision-flow-v2
**Requirements:** R1.1
**Blocked by:** #109, #111
**Status:** done
**Tracker:** https://github.com/nhhthong/decision-hook/issues/112
**New infrastructure:** none
**Files:** app/src/domain/extract.js, app/src/domain/capture.js, app/src/handlers/comment.js, app/src/handlers/llm.js, app/scripts/score-seed.js, app/test/extract.test.js
**Proof:** node app/scripts/score-seed.js with the LLM on dev: extraction precision and recall versus the rules baseline
**Step:** close
**Base:** c8bd352
**Baseline:** green: 182 pass

**What to build:** Forge LLM reads a cue comment and proposes the decision text and reason, so suggestions are cleaner than the raw comment.

- [x] Only cue comments reach the LLM, under the shared per-site counter
- [x] The LLM returns decision text, reason and a not-a-decision answer; a not-a-decision answer creates no suggestion
- [x] On error or quota the rules-only suggestion is kept
- [x] The seed-v2 score with the LLM is reported next to the rules baseline

## Test plan (added by /dev:implement-ticket)

Tier full. `cd app && npm test` (extract.test.js), `npm run lint`. On dev: post the 11 cue comments of seed v2 on a clean ticket and compare the suggestions with the answers file.

## Result

Goal: the LLM turns a cue comment into a clean suggestion or drops chatter.
Changed: `extractDecision` (tool call, 10 s timeout, shared hourly budget), `captureComment` takes `extract`, suggestion keeps the reason, no second call for a comment that already has a suggestion; `score-seed.js` prints the cue score of the rules.
Score on seed v2, the 11 comments that carry a cue (8 decisions, 3 not): rules only: precision 0.73 (8/11), recall 1.00 (8/8). With the LLM on dev (app 4.11.0, DESIGN-94): 8 suggestions, all 8 real decisions, the two Friday meeting comments and the cache review comment dropped: precision 1.00 (8/8), recall 1.00 (8/8). Texts came back as short imperative sentences, one with a reason. Small sample (11 comments, one run): do not read it as a rate.
Found on dev: 2 of 8 first calls and 1 of 5 later ones left `is_decision` out of the answer while giving the decision text; the schema now requires all three fields and a text without the yes or no counts as yes (N-69). VERIFIED on dev. Decision: D-60.
