# 68: Devpost description, technology explanation and the two bonus write-ups

**Type:** task
**Parent:** submission-m5-m7
**Requirements:** R12.5, R12.6, R0.1, R0.3
**Blocked by:** #65
**Status:** done
**Tracker:** https://github.com/nhhthong/decision-hook/issues/68
**New infrastructure:** none
**Files:** docs/devpost/description.md, docs/devpost/technology.md, docs/devpost/bonus-mcp.md, docs/devpost/bonus-agents.md
**Proof:** Four files, each ready to paste into the Devpost form, in English, reviewed by the user
**Step:** review
**Base:** e560985
**Baseline:** none: documentation only

**What to build:** every text field of the Devpost form ready to paste: project description, the explanation of the technology used (Forge, Rovo agent, MCP, Forge LLM), and one write-up each for the MCP bonus and the Agents bonus (R12.5, R12.6).

- [x] Description names the Software Teams category and the problem the app solves
- [x] Technology explanation lists each Forge module and product used, matching the production manifest
- [x] Each bonus write-up says what was built and how a judge can see it
- [x] No unlicensed music or brand marks are referenced (R0.13)
- [x] The user reviews the text

## Test plan (added by /dev:implement-ticket)

Manual review against `app/manifest.yml`, `README.md`, `PRIVACY.md`, and `docs/resources/spec.md`.

## Result

Wrote all four English Devpost files (`docs/devpost/description.md`, `docs/devpost/technology.md`, `docs/devpost/bonus-mcp.md`, `docs/devpost/bonus-agents.md`), refined the Devpost form copy with `blader/humanizer`, filled Steps 2–4 on Devpost, and the user submitted the entry at https://devpost.com/software/decision-hook (N-61).
