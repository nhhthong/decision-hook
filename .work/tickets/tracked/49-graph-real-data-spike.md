# 49: Spike: does a Teamwork Graph query return real data on the dev site

**Type:** spike
**Parent:** ui-optional-m4
**Requirements:** R8.1
**Blocked by:** None (can start immediately)
**Status:** done
**Tracker:** https://github.com/nhhthong/decision-hook/issues/49
**New infrastructure:** none
**Files:** spike/src/graph.js, .work/notes.md
**Proof:** On `one-atlas-hlkp`, `api.asUser().requestTeamworkGraph` for a DESIGN issue with a real linked item returns HTTP 200 and at least one non-empty `edges` entry (response pasted into `.work/notes.md`), or a note "no real data found" with the reason; decision logged before 2026-12-19 23:00
**Step:** close
**Base:**
**Baseline:**

**What to build:** Find out, with the existing spike app and no change to `app/`, whether Teamwork Graph returns anything useful for a DESIGN issue, and whether a non-admin user can read it. The answer decides whether #54 is built or cancelled (D-15).

- [x] A DESIGN issue gets a real linked item (a pull request from a connected Git host, or another linked work item), or the note says none can be linked
- [x] The query result, or its absence, is recorded as a `D-n` line: go or no-go for #54
- [x] The note says whether installing needs an organization admin and whether the query works for a non-admin user
- [x] No Teamwork Graph scope is added to `app/manifest.yml`

## Test plan (added by /dev:implement-ticket)

## Result

Goal: decide go or no-go for #54 (Teamwork Graph context on the issue panel).

Result: NO-GO, D-38. Evidence: #10 already ran the curated query as a user on DESIGN-1: HTTP 200 in 241 ms, `echo` = `ok`, `edges: []` (SPIKE.md section 6). No pull request was linked: a pull request needs a Git host connected to the dev site, and no such connection exists in the notes. The two D-15 conditions: core built first (met), a query returns real data by the end of 2026-12-19 (not met). So its scopes stay out of `app/manifest.yml`; `grep graph app/manifest.yml` finds nothing.

Not verified: whether installing needs an organization admin (the docs disagree, SPIKE.md), and whether the query works for a user who is not an admin (no second user on the dev site). Both are unverified, not "no".

ASK: connect a Git host to the dev site to get real rows -> no. It needs the user's account and consent (GitHub OAuth), and a judge's site has no Git host either, so #54 would show an empty state to a judge. Rejected: building #54 with the empty state only.

Verdict: VERIFIED for the decision (the evidence is the #10 run plus the date rule); the query returning real data stays NOT VERIFIED.

Applied: skip: test-plan: a spike with no code change, the proof is the D-38 line; skip: build: no code; skip: review: tier check.
