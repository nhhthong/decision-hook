# T-3: Seed and delete demo data from the project page

**Type:** feature
**Parent:** ui-optional-m4
**Requirements:** R6.1
**Blocked by:** T-2
**Status:** ready
**Tracker:** https://github.com/nhhthong/decision-hook/issues/51
**New infrastructure:** scope `write:jira-work`
**Files:** app/manifest.yml, app/src/domain/demo.js, app/src/store/decisions.js, app/src/store/conflicts.js, app/src/store/dismissals.js, app/src/resolvers/index.js, app/src/frontend/project.jsx, app/test/demo.test.js
**Proof:** `cd app && npm test` passes the demo tests with a fake Jira; on the dev site, press Seed, the page lists the scripted decisions and at least one open conflict, JQL `labels = dh-demo` returns the demo issues; press Seed again, then Delete: no error, JQL returns 0
**Step:**
**Base:**
**Baseline:**

**What to build:** Two buttons on the project page. Seed creates demo issues and comments in the project (label `dh-demo`) so that the demo script in spec section 2.4 can run: a decision comment, an issue that goes against a decision, and data for `check_against_decisions`. Delete removes everything labelled `dh-demo` and its stored rows. Both can run any number of times.

- [ ] Seed twice gives the same set; Delete then Seed works; Delete on an empty site does nothing
- [ ] Delete never touches an issue without the `dh-demo` label (DESIGN-1, DESIGN-2, DESIGN-8 stay)
- [ ] Seeded decisions are English (D-10) and include a supersede pair and an issue that conflicts with an active decision
- [ ] Decision rows and conflicts are written by the seed itself, because the issue and comment triggers use `ignoreSelf` (checked on dev)
- [ ] Only a person who may create issues and comment in the project can seed

## Test plan (added by /dev:implement-ticket)

## Result
