# 54: Teamwork Graph context on the issue panel

**Type:** feature
**Parent:** ui-optional-m4
**Requirements:** R8.1
**Blocked by:** #49
**Status:** dropped
**Tracker:** https://github.com/nhhthong/decision-hook/issues/54
**New infrastructure:** scopes `read:graph:issue:jira` and `read:graph:pull-request:external`
**Files:** app/manifest.yml, app/src/handlers/graph.js, app/src/resolvers/index.js, app/src/frontend/index.jsx, app/test/graph.test.js
**Proof:** `cd app && npm test` passes: a graph answer becomes a panel section, an empty answer hides it, an error hides it and the decisions and conflicts still render; on the dev site the item found in #49 shows on that issue's panel
**Step:**
**Base:**
**Baseline:**

**What to build:** The issue panel shows related items from Teamwork Graph when there are any. Built only when #49 records "go"; if it records "no", cancel this ticket with `/dev:plan-ticket-change` so that no graph scope reaches `app/manifest.yml` (D-15).

- [ ] The Graph call runs as the user and loads apart from the decisions, so a failure never hides them
- [ ] An empty or failed answer shows nothing, not an error
- [ ] Scopes are added and granted with `forge install --upgrade --confirm-scopes` before 2026-12-20
- [ ] Issue panel only (D-15)

## Test plan (added by /dev:implement-ticket)

## Result

Cancelled on 2026-12-20: #49 gave no-go (D-38). Requirement R8.1 is dropped with it; nothing else carried it. #55 no longer waits on it.
