# 8: Share data between Jira and Confluence with custom entities

**Type:** spike
**Parent:** e0-risk-spike
**Requirements:** R10.6
**Blocked by:** #5
**Status:** done
**New infrastructure:** custom entities, Confluence module
**Files:** spike/, SPIKE.md
**Proof:** A record written from Jira is read from Confluence, or the exact error is recorded
**Step:** close
**Tracker:** https://github.com/nhhthong/decision-hook/issues/8
**Base:** 7b0a0ec
**Baseline:**

**What to build:** One app with a module in each product sharing data through custom entities.

- [x] Write in Jira and read in Confluence tried
- [x] Result or exact error recorded, with required scopes

## Test plan (added by /dev:implement-ticket)
Tier: check (throwaway spike code). Proof: open the Jira issue panel (writes a record), then the Confluence page shows that record.

## Result
Goal: one app with a module in Jira and in Confluence sharing data through a custom entity.
Jira panel on DESIGN-1 showed "Saved from DESIGN-1 at 2026-12-17T06:43:46.250Z"; the Confluence page showed "Read from Jira record DESIGN-1 at" the same time. Scopes: read:jira-work, write:jira-work, storage:app. Verdict: VERIFIED.
ASK: upgrade the Jira install with storage:app and connect Confluence -> yes (user, 2026-12-17).
Applied: none. skip: review: tier check.
