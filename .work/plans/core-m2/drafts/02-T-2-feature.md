# T-2: Rovo agent with one read-only action that lists related decisions

**Type:** feature
**Parent:** core-m2
**Requirements:** R4.4
**Blocked by:** T-1
**Status:** ready
**New infrastructure:** rovo:agent and action modules
**Files:** app/
**Proof:** In Rovo Chat on the dev site the agent returns the decision recorded by T-1
**Step:**
**Tracker:** #23
**Base:**
**Baseline:**

**What to build:** A person asks the agent about decisions and gets the recorded ones. Deployed early so that a safety screening problem shows early.

- [ ] The agent and one read-only action are deployed to development
- [ ] The action returns only decisions of a project the caller can browse
- [ ] A blocked screening does not stop the other tickets

## Test plan (added by /dev:implement-ticket)

## Result
