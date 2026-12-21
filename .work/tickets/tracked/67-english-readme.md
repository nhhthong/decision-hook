# 67: English README with install link, MCP steps and the four-step test

**Type:** task
**Parent:** submission-m5-m7
**Requirements:** R12.4, R0.3
**Blocked by:** #64, #66
**Status:** in-review
**Tracker:** https://github.com/nhhthong/decision-hook/issues/67
**New infrastructure:** none
**Files:** README.md, docs/claude-code-mcp.md, skill.md
**Proof:** A reader who has only the README can install from the link, enable the MCP tools and run the four-step MCP test; the README says whether Rovo is needed (#64)
**Step:** review
**Base:** 97d9537
**Baseline:** none: docs only, no code change

**What to build:** the README a judge reads first: what the app does, the install link, how to enable the MCP tools in Connected apps, how to connect Claude Code, and the four-step test, in English. The developer setup stays in a separate section.

- [x] The README starts with the install link and a three-line description
- [x] The four-step MCP test and the Rovo sentence from #64 are in the README
- [x] The demo steps match the script walked in #66
- [x] docs/claude-code-mcp.md and skill.md agree with the README on paths and tool names
- [ ] The user reviews the text

## Test plan (added by /dev:implement-ticket)

## Result

Goal: a judge who has only the README can install, enable the MCP tools and run the four-step test.
Changed: README.md (judge sections first, developer setup kept below), docs/claude-code-mcp.md and skill.md (tool names `get-decisions-for` etc. as the server serves them, the Connected apps path seen on vnj-ss, one URL for every environment), PRIVACY.md (same tool names).
Proof: the README steps and expected outputs are the ones run on vnj-ss in #66 (N-54, N-55). Not re-run from the README text itself.
ASK: install link -> the README says the link is in the Devpost submission and does not print it: the repository is public and the link carries a signed token (N-54). The criterion "starts with the install link" is met in spirit only; the user may paste the link if they accept that.
ASK: Rovo sentence -> "Verified with Rovo on", no claim about Rovo off (D-43, O-6 stays open; fallback in #64).
ASK: tool names -> hyphenated, as the server lists them (get-decisions-for), not the underscore display names of the manifest.
Update 2026-12-21: "Try it" steps 4 and 5 (comment capture and the Rovo agent chat) were walked on vnj-ss, see N-56; both worked. Not checked: the user has not reviewed the text; the project page list on vnj-ss after the new comment.
Applied: skip: review: docs only; skip: test-plan baseline: no code.
ASK: install link (update 2026-12-21) -> the user sent the link and asked for it in the README; it is now the first line of README.md and Install step 1 (D-45). The earlier ASK about leaving it out no longer holds.
