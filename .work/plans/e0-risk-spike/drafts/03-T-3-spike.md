# T-3: Issue updated trigger: delay, loops, changed fields

**Type:** spike
**Parent:** e0-risk-spike
**Requirements:** R10.3
**Blocked by:** T-1
**Status:** ready
**New infrastructure:** Jira issue event trigger
**Files:** spike/, SPIKE.md
**Proof:** SPIKE.md holds five edit-to-run timings and the logged payload fields
**Step:**
**Tracker:** #7
**Base:**
**Baseline:**

**What to build:** A trigger on avi:jira:updated:issue with ignoreSelf and an expression filter that updates the issue once.

- [ ] Five delay measurements recorded
- [ ] Records whether the self-update loops and what selfGenerated holds
- [ ] Records whether the payload says which fields changed

## Test plan (added by /dev:implement-ticket)

## Result
