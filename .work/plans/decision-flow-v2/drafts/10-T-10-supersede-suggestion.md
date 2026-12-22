# T-10: Supersede suggestion

**Tracker:** #116
**Type:** feature
**Parent:** decision-flow-v2
**Requirements:** R1.3
**Blocked by:** T-6
**Status:** ready
**New infrastructure:** none
**Files:** app/src/domain/suggest.js, app/src/frontend/index.jsx, app/test/suggest.test.js
**Proof:** on dev, 'Actually let's go with GraphQL' after a REST decision shows 'Replaces X?' with a Supersede button
**Step:**
**Base:**
**Baseline:**

**What to build:** When a new decision resembles or reverses an active one, the panel asks whether it replaces it, so two opposite decisions do not stay active.

- [ ] A new suggestion or decision is compared with active decisions of the project
- [ ] A likely replacement shows 'Replaces X?' with a Supersede button; only a person supersedes (D-9)
- [ ] Declining keeps both decisions active

## Test plan (added by /dev:implement-ticket)

## Result
