# T-6: Write skill.md and Claude Code connection guide

**Type:** task
**Parent:** ai-mcp-m3
**Requirements:** R5.4
**Blocked by:** T-1, T-2, T-3
**Status:** ready
**New infrastructure:** none
**Files:** skill.md, docs/claude-code-mcp.md
**Proof:** `skill.md` and `docs/claude-code-mcp.md` match the exact `rovo:mcp` tool keys, inputs, and `https://mcp.atlassian.com/forge/<appId>` endpoint in `app/manifest.yml`

**What to build:** Documentation and an agent skill telling coding agents how to connect Claude Code to Decision Hook over MCP and when to call `get_decisions_for`, `check_against_decisions`, and `record_decision`.

- [ ] `skill.md` documents the 3 MCP tools, their inputs, and workflow rules (including D-9 non-superseding)
- [ ] `docs/claude-code-mcp.md` gives step-by-step instructions to connect Claude Code to `https://mcp.atlassian.com/forge/<appId>` (D-12) and enable MCP tools in Connected apps

## Test plan (added by /dev:implement-ticket)

## Result
