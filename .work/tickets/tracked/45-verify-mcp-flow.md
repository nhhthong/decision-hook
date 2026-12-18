# 45: Verify four-step MCP flow and fallback on dev site

**Type:** task
**Parent:** ai-mcp-m3
**Requirements:** R5.5
**Blocked by:** 39, 40, 41 (done)
**Status:** done
**New infrastructure:** none
**Files:** .work/notes.md
**Proof:** All 3 MCP tools are deployed, enabled in Connected apps, and verified end-to-end from Claude Code against the dev site (or fallback decision recorded in `.work/notes.md`)
**Step:** close
**Tracker:** https://github.com/nhhthong/decision-hook/issues/45
**Base:** be2cb70
**Baseline:** green (`cd app && npm test`, 94 pass; `npm run lint` clean; `forge lint` no issues)

**What to build:** Deploy the M3 app to the dev site and verify the 4-step MCP flow (deploy, enable in Connected apps, connect via OAuth, call all 3 tools), recording the outcome in `.work/notes.md`, without turning Rovo off (D-14).

- [x] `forge deploy -e development` succeeds with `rovo:mcp` and Rovo actions
- [x] All 3 MCP tools (`get_decisions_for`, `check_against_decisions`, `record_decision`) are verified end-to-end on the dev site (or fallback documented per milestone M1/M3)

## Test plan (added by /dev:implement-ticket)
Tier: check (no code change; the proof is a manual end-to-end run, guide in `docs/claude-code-mcp.md` section 4)
Command: from Claude Code with `decision-hook` MCP connected, call the 3 tools on the dev site and read the results.

## Result

Goal: verify the four-step MCP flow on the dev site and record the outcome.
Changed: `.work/notes.md` (N-11, N-12, N-13, D-22), `.work/spec-index.md`, this file. No app code changed.
Proof (dev site `one-atlas-hlkp`, app 3.1.0, Rovo left on per D-14):
- `forge deploy -e development`: `Deployed decision-hook to the development environment` (3.1.0, lint clean).
- Connected apps: "Expose tools to MCP-compatible apps" Disabled -> Enabled.
- `/mcp`: `Signed in and connected to decision-hook.` (endpoint `/forge/<appId>`).
- `get-decisions-for_development` DESIGN: 6 decisions, `incomplete: false`.
- `check-against-decisions_development` "Add Redis cache for API rate limiting": one match, the active `Use Valkey for rate limiting`; the superseded Redis one is absent.
- `record-decision_development` DESIGN-1: returned the new active decision. On DESIGN-12 it returned `There is no accessible issue with that key in this project.` (issue does not exist).
- `get-decisions-for_development` again: the new decision is listed first, `status: active`.
- Verdict: VERIFIED.
Pre-existing failures: none. `cd app && npm test` 94 pass, `npm run lint` clean.
Decisions: D-22. ASK: redeploy to development although M3 is not in the deploy exception (D-11, D-18) -> yes, user approved in chat.
Follow-ups: a test decision "MCP verification test..." stays on DESIGN-1 on the dev site. Not tried: `/forge/v1/{appId}` and MCP with Rovo off (M5). `docs/claude-code-mcp.md` example issue DESIGN-12 does not exist (N-13).
Applied: skip: review: tier check; skip: orient: no code change.
