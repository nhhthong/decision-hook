# 7: Issue updated trigger: delay, loops, changed fields

**Type:** spike
**Parent:** e0-risk-spike
**Requirements:** R10.3
**Blocked by:** #5
**Status:** in-progress
**New infrastructure:** Jira issue event trigger
**Files:** spike/, SPIKE.md
**Proof:** SPIKE.md holds five edit-to-run timings and the logged payload fields
**Step:** build
**Tracker:** https://github.com/nhhthong/decision-hook/issues/7
**Base:** 4e1c555
**Baseline:**

**What to build:** A trigger on avi:jira:updated:issue with ignoreSelf and an expression filter that updates the issue once.

- [ ] Five delay measurements recorded
- [ ] Records whether the self-update loops and what selfGenerated holds
- [ ] Records whether the payload says which fields changed

## Test plan (added by /dev:implement-ticket)
Tier: check (throwaway spike code). Proof: `forge logs -e development` shows five edit-to-run delays, the changed field names and selfGenerated.

## Result
