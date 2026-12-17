# 8: Share data between Jira and Confluence with custom entities

**Type:** spike
**Parent:** e0-risk-spike
**Requirements:** R10.6
**Blocked by:** #5
**Status:** in-progress
**New infrastructure:** custom entities, Confluence module
**Files:** spike/, SPIKE.md
**Proof:** A record written from Jira is read from Confluence, or the exact error is recorded
**Step:** build
**Tracker:** https://github.com/nhhthong/decision-hook/issues/8
**Base:** 7b0a0ec
**Baseline:**

**What to build:** One app with a module in each product sharing data through custom entities.

- [ ] Write in Jira and read in Confluence tried
- [ ] Result or exact error recorded, with required scopes

## Test plan (added by /dev:implement-ticket)
Tier: check (throwaway spike code). Proof: open the Jira issue panel (writes a record), then the Confluence page shows that record.

## Result
