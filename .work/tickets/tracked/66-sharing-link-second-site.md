# 66: Create the Sharing install link and install on a second site

**Type:** task
**Parent:** submission-m5-m7
**Requirements:** R12.2, R12.3
**Blocked by:** #65
**Status:** done
**Tracker:** https://github.com/nhhthong/decision-hook/issues/66
**New infrastructure:** none
**Files:** .work/notes.md
**Proof:** The link installs the app on a second site by a site admin, and the demo script runs there from an empty project without an error or a blank screen
**Step:** close
**Base:** da672da
**Baseline:** none: no code change

**What to build:** one install link that people outside the organization can use, tested the way a judge will use it. The user does the console and install steps; the agent walks the demo (R12.2, R12.3). The milestone puts this test in M5 and the spec puts it in E0; O-3 asks which holds, so closing O-3 is the user's call.

- [x] In the developer console, Distribution is set to Sharing (not "Sharing within organization"), and the link is created once (creating it again breaks the old link)
- [x] The link is recorded as a N-n line
- [x] A site admin on a second site installs the app from the link and accepts the scopes
- [~] The demo script (spec 2.4) is walked on the second site; each defect is reported against the owning ticket, not fixed here
- [x] The result is recorded, and O-3 is left for the user to close

## Test plan (added by /dev:implement-ticket)

## Result

Goal: a judge can install production from the Sharing link on another site and use the app.
Changed: no code. Notes N-54 (install and checks on vnj-ss), N-55 (production MCP 4 steps), D-43; corrections to N-51, N-52, N-53 appended.
Proof: the user installed production 2.2.0 on vnj-ss through the link; panel with icon, project tab, seed, conflict on SCRUM-6 and the 4 MCP steps ran there without error. Verdict: VERIFIED for install, panel, project tab, seed, conflict and MCP.
ASK: link recorded as a N-n line -> N-54 records that the link exists and works, not the link itself, because it carries a signed token. ASK: O-3 -> left open for the user.
Not checked: the full demo script (spec 2.4) end to end, including the LLM re-score; a viewer without edit permission (N-46); the panel error state; why the panel starts collapsed on first open on vnj-ss; MCP with Rovo off (O-6, #64).
Applied: skip: review: tier check; skip: test-plan baseline: no code.
