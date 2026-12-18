# T-3: Add record_decision MCP tool

**Type:** feature
**Parent:** ai-mcp-m3
**Requirements:** R5.3, R5.6
**Blocked by:** T-1
**Status:** ready
**New infrastructure:** none
**Files:** app/manifest.yml, app/src/handlers/mcp.js, app/src/domain/mcp.js, app/src/domain/record.js, app/test/mcp.test.js
**Proof:** `cd app && npm test && npm run lint` passes; `record_decision` stores an active decision on an issue in the project and refuses unauthorized callers or secured issues

**What to build:** A coding agent records a new active decision on a Jira issue via `record_decision`, marked with its MCP source and unable to supersede existing decisions (D-9).

- [ ] `record-decision` MCP action is wired into `rovo:mcp` in `app/manifest.yml`
- [ ] Caller permission to comment on the target issue is verified via `asApp()` and secured issues are refused (D-2, D-6, D-13)
- [ ] Stored decision is active, uses an `mcp:`-scoped key, and cannot supersede an existing decision (D-9)

## Test plan (added by /dev:implement-ticket)

## Result
