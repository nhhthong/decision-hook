# Brief: ai-mcp-m3 (M3: AI and MCP)

## Goal
Complete the Rovo agent (answer why, record a decision in chat) and deliver the 3 Forge MCP tools (`get_decisions_for`, `check_against_decisions`, `record_decision`) with `skill.md`, Claude Code connection guide, and 4-step MCP verification on the dev site.

## Requirements
- `R4.1` (✅): spec F4, agent answers why (reason, date, source issue, superseded status)
- `R4.2` (✅, already shipped in `#23`): spec F4, agent lists related decisions
- `R4.3` (✅): spec F4, record a decision in chat (Rovo action)
- `R5.1` (✅): spec F5, `get_decisions_for` MCP tool
- `R5.2` (✅): spec F5, `check_against_decisions` MCP tool
- `R5.3` (✅): spec F5, `record_decision` MCP tool
- `R5.4` (✅): spec F5 + E6, `skill.md` and Claude Code connection guide
- `R5.5` (✅): milestone M1, four-step MCP success test and fallback
- `R5.6` (✅): spec E6, tools run as app identity (`asApp()`) with caller permission check

## Binding Decisions & Notes
- `D-2` / `ADR-0002`: MCP tools run with `asApp()` within one project per call; every tool requires a project key and checks that the caller (`context.principal` / `context.accountId`) can browse that project before reading or writing decisions.
- `D-9`: Only a person in the UI supersedes; `record_decision` from MCP adds an active decision marked with its source and cannot supersede.
- `D-12`: MCP endpoint is `https://mcp.atlassian.com/forge/<appId>`.
- `D-13`: An MCP invocation carries the caller account id in `context.principal` (`context?.accountId ?? context?.principal?.accountId`).
- `D-14` / `O-6`: The "MCP with Rovo turned off" check moved to M5; do not test turning Rovo off in M3.
- `D-20`: Rovo actions read/write Jira with `asUser()`; MCP stays `asApp()` — do not reuse Rovo actions for MCP.
- `D-6`: No capture from restricted comments or secured issues.

## Code Map
- `app/manifest.yml`: already has `rovo:agent` (`decision-agent`), `action` (`list-decisions`), `decision` custom entity (`commentId`, `issueId`, `issueKey`, `projectId`, `text`, `reason`, `authorId`, `createdAt`, `updatedAt`, `status`, `supersededBy`, `commentDeleted`, `labels`, `components`). Does NOT yet have `rovo:mcp` or a Rovo `record-decision` action.
- `app/src/domain/`: `list.js` (used by Rovo `list-decisions`), `candidates.js` (rule matching), `record.js` (`prepareDecision`, `recordDecision`), `visible.js` (`sourceVisible`, `commentVisible`), `capture.js`, `check.js`, `dismiss.js`, `panel.js`, `supersede.js`.
- `app/src/handlers/`: `action.js` (`onListDecisions`), `jira.js` (`jira` asApp + `jiraAsUser` asUser), `comment.js`, `issue.js`, `retry.js`.
- `app/src/store/decisions.js`, `conflicts.js`, `dismissals.js`.
- `spike/manifest.yml` & `spike/src/mcp.js`: working `rovo:mcp` spike showing `context?.accountId ?? context?.principal?.accountId`.
- Tests: `cd app && npm test` (68 pass) and `cd app && npm run lint`.

## Constraints
- Vertical slices only: each ticket crosses layers and is independently verifiable.
- Infrastructure (`rovo:mcp`) arrives with the first ticket that needs it.
- No PR size cap (`workflow.md`).
