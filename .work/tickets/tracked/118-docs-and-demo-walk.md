# 118: Docs and demo walk

**Type:** feature
**Parent:** decision-flow-v2
**Requirements:** R3.1, R6.1
**Blocked by:** #109, #111, #112, #113, #114, #115, #116
**Status:** done
**Tracker:** https://github.com/nhhthong/decision-hook/issues/118
**New infrastructure:** none
**Files:** PRIVACY.md, README.md, skill.md, .work/notes.md, app/src/domain/demo.js, app/src/handlers/jira.js, app/test/demo.test.js
**Proof:** a run log of the full demo on dev recorded as a note
**Step:** close
**Base:** bc98b38
**Baseline:** green: 203 pass

**What to build:** The documents say what goes to the model, and the whole demo has been walked on dev from a seeded project.

- [x] PRIVACY.md and README state that cue comments, ticket text and decisions go to the Forge LLM with the per-site cap
- [x] skill.md describes the pending record_decision
- [x] The full demo is walked on dev from an empty project and logged as a note

## Test plan (added by /dev:implement-ticket)

Tier light. Read the documents against the code; `cd app && npm test` for the seed change; walk the demo on dev.

## Result

Goal: honest documents and a demo that works on any project.
Changed: PRIVACY.md (suggestion, LLM counter and check marker records; four kinds of text sent; cap and fallback), README.md (new flow, queue consumer, Rovo versus MCP), skill.md already described pending (checked, no change). Seed: a project without an Epic type now gets a "Relates" link from the child to the epic (`linkIssues`), found while walking the demo.
Proof: see N-70 for the run log. `cd app && npm test` 225 pass. VERIFIED; the gaps of N-70 were closed in N-71.
