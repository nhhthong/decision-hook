# T-2: Seed v2 with expected answers

**Tracker:** #108
**Type:** feature
**Parent:** decision-flow-v2
**Requirements:** R6.1
**Blocked by:** None (can start immediately)
**Status:** ready
**New infrastructure:** none
**Files:** app/src/domain/demo.js, app/test/demo.test.js, app/test/fixtures/seed-v2-answers.json, app/scripts/score-seed.js
**Proof:** node app/scripts/score-seed.js prints precision and recall of the rules alone
**Step:**
**Base:**
**Baseline:**

**What to build:** Seed demo data creates a realistic project (about 12 issues, 40 comments) and the repo holds the expected answer for every comment and ticket, so each later change can be scored.

- [ ] Seed creates about 12 issues and 40 comments: explicit Decision:, real English cues, 'agreed' traps that are not decisions, plain chat, Done and Backlog issues, an epic with a child
- [ ] Delete demo data still removes everything Seed made
- [ ] An answers file lists which comments are decisions and which tickets conflict with which decision
- [ ] A score script prints precision and recall for the rules alone; the report is saved in the PR

## Test plan (added by /dev:implement-ticket)

## Result
