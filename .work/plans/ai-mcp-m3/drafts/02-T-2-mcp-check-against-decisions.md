# T-2: Add check_against_decisions MCP tool

**Type:** feature
**Parent:** ai-mcp-m3
**Requirements:** R5.2, R5.6
**Blocked by:** T-1
**Status:** ready
**New infrastructure:** none
**Files:** app/manifest.yml, app/src/handlers/mcp.js, app/src/domain/mcp.js, app/test/mcp.test.js
**Proof:** `cd app && npm test && npm run lint` passes; `check_against_decisions` returns matching active project decisions for proposed work and denies unauthorized callers

**What to build:** A coding agent checks planned work (summary, description, labels, or components) against active decisions in one Jira project via `check_against_decisions`.

- [ ] `check-against-decisions` action is wired into `rovo:mcp` in `app/manifest.yml`
- [ ] Caller browse permission on `projectKey` is checked via `asApp()` (D-2, D-13)
- [ ] Only visible active decisions matching labels, components, or keywords are returned (reusing `candidates.js` and `visible.js`)

## Test plan (added by /dev:implement-ticket)

## Result
