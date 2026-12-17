# 10: Teamwork Graph query and scope recommendation

**Type:** spike
**Parent:** e0-risk-spike
**Requirements:** R10.5, R10.7
**Blocked by:** #6, #7, #8, #9
**Status:** done
**New infrastructure:** Teamwork Graph API
**Files:** spike/, SPIKE.md
**Proof:** SPIKE.md answers all six questions and recommends keep or drop for F8 and F9
**Step:** close
**Tracker:** https://github.com/nhhthong/decision-hook/issues/10
**Base:** 22e7cc5
**Baseline:**

**What to build:** One Teamwork Graph query, then a keep or drop recommendation for Teamwork Graph and Confluence.

- [x] Required scopes recorded, and whether install needs an org admin
- [x] SPIKE.md covers all six questions
- [x] Keep or drop recommendation for F8 and F9

## Test plan (added by /dev:implement-ticket)
Tier: check
Proof: the "Run graph query" button on the Jira issue panel shows the HTTP status, data or errors, and latency.

## Result
Goal: one Teamwork Graph query, then keep or drop F8 and F9.
Changed: two graph scopes, `spike/src/graph.js`, a button on the issue panel, SPIKE.md section 6 and recommendation.
Proof: one click returned status 200, `echo` ok, `edges` [], 241 ms. Verdict: VERIFIED for the call, INCONCLUSIVE for reading data.
ASK: grant the two scopes on the dev site and run the query once? -> user agreed.
Open: O-1 (F8), O-2 (F9) wait on the user.
Applied: dev:test-plan, dev:review-code.
Review: Standards and Spec run; fixed the F8/F9 wording (docs disagree on admin role, value untested). Noted: `graph.js` loses the HTTP status when the reply is not JSON (throwaway code). Impact and Adversary skipped: tier check.
