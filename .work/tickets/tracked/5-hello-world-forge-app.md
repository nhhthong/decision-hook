# 5: Hello-world Forge app on the dev site

**Type:** task
**Parent:** e0-risk-spike
**Requirements:** R10.1
**Blocked by:** None (can start immediately)
**Status:** in-progress
**New infrastructure:** Forge Jira app (issue panel, app.rovo)
**Files:** spike/, SPIKE.md
**Proof:** forge install list shows the app; the panel renders on an issue of the dev site
**Step:** build
**Tracker:** https://github.com/nhhthong/decision-hook/issues/5
**Base:**
**Baseline:**

**What to build:** A minimal Jira app with an issue panel and app.rovo metadata, deployed to development and installed on the dev site.

- [ ] Manifest declares an issue panel and app.rovo
- [ ] Deployed to development and installed
- [ ] Panel renders on an issue; SPIKE.md records commands and timings

## Test plan (added by /dev:implement-ticket)
Tier: check (throwaway spike code). Proof: deploy and install exit 0, `forge install list` shows Up-to-date, panel seen on an issue.

## Result
Goal: a Jira issue panel app with app.rovo on the dev site.
Deployed (2.0.0) and installed; `forge install list`: development, one-atlas-hlkp.atlassian.net: Jira, Up-to-date. Verdict: NOT VERIFIED.
OPEN: CLI 16.2.0 needs `forge login` again before app.rovo can be deployed. Owed by the user since 2026-12-17.
OPEN: panel not seen; the automation browser is not signed in to the dev site. Owed by the user since 2026-12-17.
ASK: run forge create with --accept-terms, deploy and install -> yes (user, 2026-12-17).
Applied: none. skip: review: tier check.
