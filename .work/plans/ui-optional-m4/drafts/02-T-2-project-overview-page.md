# T-2: Project overview page with decisions, open conflicts and supersede history

**Type:** feature
**Parent:** ui-optional-m4
**Requirements:** R3.1, R3.2
**Blocked by:** None (can start immediately)
**Status:** ready
**Tracker:** https://github.com/nhhthong/decision-hook/issues/50
**New infrastructure:** `jira:projectPage` module and an index by project on the `conflict` entity
**Files:** app/manifest.yml, app/src/frontend/project.jsx, app/src/domain/overview.js, app/src/store/conflicts.js, app/src/resolvers/index.js, app/test/overview.test.js
**Proof:** `cd app && npm test && npm run lint` pass; on the dev site the Decision Hook page under project DESIGN shows the three lists, an empty message on a project with nothing, a spinner while loading, and an error with a retry on failure
**Step:**
**Base:**
**Baseline:**

**What to build:** A person opens the Decision Hook page of a Jira project and sees its decisions (newest first), the open conflicts (issue and decision), and the supersede history (a superseded decision shows what replaced it). The page has loading, empty and error states.

- [ ] Decisions of the project are listed, each with its reason, date and source issue
- [ ] An open conflict is listed; a dismissed one ("Not a conflict", D-19) is not
- [ ] A superseded decision shows what replaced it
- [ ] A decision whose source comment is restricted or whose issue is secured is not listed (D-6, D-20)
- [ ] Empty project shows an empty message; a failing read shows an error with a retry and does not blank the page
- [ ] The page reads Jira as the person (D-20) and reuses the existing list and visibility code

## Test plan (added by /dev:implement-ticket)

## Result
