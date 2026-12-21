# 55: Walk the demo script from an empty project on development

**Type:** task
**Parent:** ui-optional-m4
**Requirements:** R3.1, R3.2, R6.1, R7.1
**Blocked by:** #51, #52, #53
**Status:** done
**Tracker:** https://github.com/nhhthong/decision-hook/issues/55
**New infrastructure:** none
**Files:** .work/notes.md
**Proof:** On a project with no `dh-demo` data: Seed, open the project page, open a demo issue and see its conflict, flip the LLM switch both ways, Delete, Seed again: zero errors and no blank screen, run log in `.work/notes.md`
**Step:** close
**Base:** cf52489
**Baseline:** none: no code change

**What to build:** One run of the spec section 2.4 demo script steps 2 to 5 on the dev site with everything deployed together. Defects go back to the ticket that owns them. The D-15 outcome (Graph kept or its scopes removed) is recorded before 2026-12-20.

- [x] The walk completes with no error and no blank screen
- [x] The D-15 outcome is in `.work/notes.md`; with #54 cancelled the Graph step is skipped
- [x] Defects are reported against the owning ticket, not fixed here

## Test plan (added by /dev:implement-ticket)

## Result

Goal: one clean walk of the demo script on dev with everything deployed (4.3.0).
Changed: run log in `.work/notes.md` (N-48). No code changed.
Proof: Seed, project page, demo issue DESIGN-34 conflict, LLM switch off and on, Delete, Seed again: zero errors, no blank screen. Verdict: VERIFIED.
D-15 outcome: D-38 (Graph dropped, #54 cancelled), Graph step skipped. No defects found, none reported.
Left on dev: DESIGN-35 to DESIGN-37 seeded, DESIGN-31, LLM switch ON.
ASK: Delete -> pressed, it removes only the 3 issues the app seeded (D-34), the ticket proof requires it.
Applied: skip: test-plan: task with a run log as proof; skip: review: no code.
