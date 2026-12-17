# 7: Issue updated trigger: delay, loops, changed fields

**Type:** spike
**Parent:** e0-risk-spike
**Requirements:** R10.3
**Blocked by:** #5
**Status:** done
**New infrastructure:** Jira issue event trigger
**Files:** spike/, SPIKE.md
**Proof:** SPIKE.md holds five edit-to-run timings and the logged payload fields
**Step:** close
**Tracker:** https://github.com/nhhthong/decision-hook/issues/7
**Base:** 4e1c555
**Baseline:**

**What to build:** A trigger on avi:jira:updated:issue with ignoreSelf and an expression filter that updates the issue once.

- [x] Five delay measurements recorded
- [x] Records whether the self-update loops and what selfGenerated holds
- [x] Records whether the payload says which fields changed

## Test plan (added by /dev:implement-ticket)
Tier: check (throwaway spike code). Proof: `forge logs -e development` shows five edit-to-run delays, the changed field names and selfGenerated.

## Result
Goal: know the delay, loop behaviour and payload of the issue-updated trigger.
`forge logs -e development`: delayMs 2449, 805, 792, 773, 749; changed ["summary"]; one self-made ["labels"] event with selfGenerated true, seen only by the trigger without ignoreSelf. Verdict: VERIFIED.
ASK: upgrade the development install with read/write jira-work and edit DESIGN-1 -> yes (user, 2026-12-17).
Left on the dev site: label dh-spike on DESIGN-1; summary restored.
Applied: none. skip: review: tier check.
