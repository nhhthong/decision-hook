# T-1: Add rovo:mcp server, caller permission gate, and get_decisions_for

**Type:** feature
**Parent:** ai-mcp-m3
**Requirements:** R5.1, R5.6
**Blocked by:** None (can start immediately)
**Status:** ready
**New infrastructure:** rovo:mcp module (`dhook-mcp`)
**Files:** app/manifest.yml, app/src/handlers/jira.js, app/src/handlers/mcp.js, app/src/domain/mcp.js, app/src/index.js, app/test/mcp.test.js
**Proof:** `cd app && npm test && npm run lint` passes; `get_decisions_for` returns active/superseded decisions for a browsable project and denies callers without browse permission

**What to build:** A coding agent connected over MCP fetches decisions for a Jira project through `get_decisions_for`, running as app identity (`asApp()`) while verifying that the caller (`context.principal` / `context.accountId`) can browse that project.

- [ ] `rovo:mcp` and `get-decisions-for` action are declared in `app/manifest.yml`
- [ ] Caller `accountId` is checked for project browse permission via `asApp()` before reading decisions (D-2, D-13, ADR-0002)
- [ ] Unreadable, secured, or moved decisions are excluded (D-6)

## Test plan (added by /dev:implement-ticket)

## Result
