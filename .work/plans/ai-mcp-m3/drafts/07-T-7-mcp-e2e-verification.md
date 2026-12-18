# T-7: Verify four-step MCP flow and fallback on dev site

**Type:** task
**Parent:** ai-mcp-m3
**Requirements:** R5.5
**Blocked by:** T-1, T-2, T-3, T-6
**Status:** ready
**New infrastructure:** none
**Files:** .work/notes.md
**Proof:** All 3 MCP tools are deployed, enabled in Connected apps, and verified end-to-end from Claude Code against the dev site (or fallback decision recorded in `.work/notes.md`)

**What to build:** Deploy the M3 app to the dev site and verify the 4-step MCP flow (deploy, enable in Connected apps, connect via OAuth, call all 3 tools), recording the outcome in `.work/notes.md` (without turning Rovo off per D-14).

- [ ] `forge deploy -e development` succeeds with `rovo:mcp` and Rovo actions
- [ ] All 3 MCP tools (`get_decisions_for`, `check_against_decisions`, `record_decision`) are verified end-to-end on the dev site (or fallback documented per milestone M1/M3)

## Test plan (added by /dev:implement-ticket)

## Result
