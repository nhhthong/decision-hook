# T-3: Show a possible conflict on an issue that goes against an active decision

**Type:** feature
**Parent:** core-m2
**Requirements:** R2.1, R2.2, R2.4
**Blocked by:** T-1
**Status:** ready
**New infrastructure:** issue created and updated triggers, conflict entity
**Files:** app/
**Proof:** `node --test` in app/ exits 0; a contrary issue on the dev site shows "Possible conflict" on its panel
**Step:**
**Tracker:** #24
**Base:**
**Baseline:**

**What to build:** A person creates or edits an issue that looks contrary to a decision and sees a warning with that decision.

- [ ] Issues are checked on create and on summary, description, label or component changes (D-7)
- [ ] A candidate shares a component, a label, or at least two English keywords (ADR 0001, D-10)
- [ ] The panel shows at most three, each with decision, reason, decider and source issue
- [ ] Events caused by the app are ignored
- [ ] Recorded whether the panel appears on a fresh issue without a person adding it

## Test plan (added by /dev:implement-ticket)

## Result
