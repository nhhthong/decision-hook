# T-1: Spike: does a Teamwork Graph query return real data on the dev site

**Type:** spike
**Parent:** ui-optional-m4
**Requirements:** R8.1
**Blocked by:** None (can start immediately)
**Status:** ready
**Tracker:** https://github.com/nhhthong/decision-hook/issues/49
**New infrastructure:** none
**Files:** spike/src/graph.js, .work/notes.md
**Proof:** On `one-atlas-hlkp`, `api.asUser().requestTeamworkGraph` for a DESIGN issue with a real linked item returns HTTP 200 and at least one non-empty `edges` entry (response pasted into `.work/notes.md`), or a note "no real data found" with the reason; decision logged before 2026-12-19 23:00
**Step:**
**Base:**
**Baseline:**

**What to build:** Find out, with the existing spike app and no change to `app/`, whether Teamwork Graph returns anything useful for a DESIGN issue, and whether a non-admin user can read it. The answer decides whether T-6 is built or cancelled (D-15).

- [ ] A DESIGN issue gets a real linked item (a pull request from a connected Git host, or another linked work item), or the note says none can be linked
- [ ] The query result, or its absence, is recorded as a `D-n` line: go or no-go for T-6
- [ ] The note says whether installing needs an organization admin and whether the query works for a non-admin user
- [ ] No Teamwork Graph scope is added to `app/manifest.yml`

## Test plan (added by /dev:implement-ticket)

## Result
