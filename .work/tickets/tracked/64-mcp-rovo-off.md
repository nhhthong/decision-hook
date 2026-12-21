# 64: Spike: does the MCP flow work with Rovo turned off on the site

**Type:** spike
**Parent:** submission-m5-m7
**Requirements:** R12.4, R0.11
**Blocked by:** None (can start immediately)
**Status:** done
**Tracker:** https://github.com/nhhthong/decision-hook/issues/64
**New infrastructure:** none
**Files:** .work/notes.md, .work/spec-index.md
**Proof:** A D-n line in .work/notes.md answers O-6 with the exact calls and results, and O-6 is marked closed in the spec index
**Step:** close
**Base:** cf52489
**Baseline:** none: no code change

**What to build:** find out whether a person can enable the Decision Hook MCP tools and call them from Claude Code on a site where Rovo is turned off, so the README can say "works without Rovo" or "needs Rovo" (O-6, D-14, R0.11). The 4-step flow was verified with Rovo ON only (D-22).

- [ ] With Rovo off on the dev site, the result of each of the 4 steps (deploy, enable tools in Connected apps, OAuth, call a tool) is recorded as a D-n line
- [ ] The Rovo-off setting is changed back, or the line says it was left off
- [x] O-6 is closed in the spec index and names the sentence the README will use

## Test plan (added by /dev:implement-ticket)

## Result

Goal: answer O-6, does the MCP flow need Rovo on the site.
Answer (D-39): the tools work with Rovo blocked for Jira. Limit: enable-tools and OAuth were not redone, the calls reused the existing grant (D-22).
Changed: `.work/notes.md` (D-39), `.work/spec-index.md` (O-6 closed, README sentence). Rovo-off setting changed back: Jira removed from the Blocklist (empty before).
Proof: get_decisions_for and check_against_decisions returned the right data 3.5 min after the block. Verdict: VERIFIED for the tool calls, INCONCLUSIVE for a fresh enable plus OAuth with Rovo off.
Not checked: the Rovo agent stopping during the block.
Applied: skip: test-plan: spike with notes as proof; skip: review: no code.


Correction 2026-12-21 (D-40): the answer above is withdrawn. The Rovo Blocklist did not turn Rovo off (the Rovo agent still answered 7 min after the block), so the calls ran with Rovo on. Verdict: NOT VERIFIED. Jira was removed from the Blocklist again. Waiting on the user: choose (a) test on a second site with no Rovo (#66) or (b) README says "verified with Rovo on" only.

Closed 2026-12-21 (D-47): the user chose option (b) — no test on a Rovo-off site. README.md ("Does it need Rovo?") already states only what is verified ("It was verified with Rovo on... It was not tested with Rovo off, so this README makes no claim about that case."). O-6 closed in `.work/spec-index.md`.
