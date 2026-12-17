# 5: Hello-world Forge app on the dev site

**Type:** task
**Parent:** e0-risk-spike
**Requirements:** R10.1
**Blocked by:** None (can start immediately)
**Status:** done
**New infrastructure:** Forge Jira app (issue panel, app.rovo)
**Files:** spike/, SPIKE.md
**Proof:** forge install list shows the app; the panel renders on an issue of the dev site
**Step:** close
**Tracker:** https://github.com/nhhthong/decision-hook/issues/5
**Base:**
**Baseline:**

**What to build:** A minimal Jira app with an issue panel and app.rovo metadata, deployed to development and installed on the dev site.

- [x] Manifest declares an issue panel and app.rovo
- [x] Deployed to development and installed
- [x] Panel renders on an issue; SPIKE.md records commands and timings

## Test plan (added by /dev:implement-ticket)
Tier: check (throwaway spike code). Proof: deploy and install exit 0, `forge install list` shows Up-to-date, panel seen on an issue.

## Result
Goal: a Jira issue panel app with app.rovo on the dev site.
Deployed to development (2.1.0, app.rovo, nodejs26.x); `forge install list`: development, Jira, Up-to-date; panel on DESIGN-1 shows "Hello world!" and the resolver reply. Verdict: VERIFIED.
ASK: run forge create with --accept-terms, deploy and install -> yes (user, 2026-12-17).
Applied: none. skip: review: tier check.
