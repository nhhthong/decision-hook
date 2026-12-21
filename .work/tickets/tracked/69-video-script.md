# 69: Video script under five minutes and a rehearsal

**Type:** task
**Parent:** submission-m5-m7
**Requirements:** R12.7, R0.13
**Blocked by:** #55, #66
**Status:** in-progress
**Tracker:** https://github.com/nhhthong/decision-hook/issues/69
**New infrastructure:** none
**Files:** docs/devpost/video-script.md
**Proof:** The script, read at speaking speed, fits under 5 minutes, and a rehearsal run on the second site shows the Forge LLM step working
**Step:** build
**Base:** 47b1693
**Baseline:** none: docs only

**What to build:** a script that follows the demo script (spec 2.4) and a rehearsal against the second site, so the user can record the final take in one pass (R12.7).

- [x] Script has a timed scene list totalling under 5 minutes
- [x] One scene shows the Forge LLM re-score running (log line or panel)
- [x] The rehearsal notes list any step that failed, with the owning ticket
- [x] No unlicensed music or brand marks in the plan (R0.13)
- [ ] The user approves the script

## Test plan (added by /dev:implement-ticket)

## Result

## Result

Goal: a script the user can record in one pass.
Changed: docs/devpost/video-script.md (6 scenes, voice and pace, rehearsal notes, setup).
Proof: rehearsal on vnj-ss, 2026-12-21: scenes 1 to 4 ran in the signed-in browser, the production log line for the LLM re-score appeared, the Rovo agent answered, and Claude Code called check-against-decisions in a headless run. Findings are in the script's Rehearsal notes (panel does not refresh by itself; Claude Code needs a clean folder with one MCP server).
Not checked: record-decision inside the Claude Code run; scene 6; the user has not approved the script.
Applied: skip: review: docs only; skip: test-plan baseline: no code.
