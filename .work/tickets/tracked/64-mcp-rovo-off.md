# 64: Spike: does the MCP flow work with Rovo turned off on the site

**Type:** spike
**Parent:** submission-m5-m7
**Requirements:** R12.4, R0.11
**Blocked by:** None (can start immediately)
**Status:** ready
**Tracker:** https://github.com/nhhthong/decision-hook/issues/64
**New infrastructure:** none
**Files:** .work/notes.md, .work/spec-index.md
**Proof:** A D-n line in .work/notes.md answers O-6 with the exact calls and results, and O-6 is marked closed in the spec index
**Step:**
**Base:**
**Baseline:**

**What to build:** find out whether a person can enable the Decision Hook MCP tools and call them from Claude Code on a site where Rovo is turned off, so the README can say "works without Rovo" or "needs Rovo" (O-6, D-14, R0.11). The 4-step flow was verified with Rovo ON only (D-22).

- [ ] With Rovo off on the dev site, the result of each of the 4 steps (deploy, enable tools in Connected apps, OAuth, call a tool) is recorded as a D-n line
- [ ] The Rovo-off setting is changed back, or the line says it was left off
- [ ] O-6 is closed in the spec index and names the sentence the README will use

## Test plan (added by /dev:implement-ticket)

## Result
