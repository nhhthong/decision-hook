# T-5: Record a decision from Rovo chat

**Type:** feature
**Parent:** ai-mcp-m3
**Requirements:** R4.3
**Blocked by:** None (can start immediately)
**Status:** ready
**New infrastructure:** none
**Files:** app/manifest.yml, app/src/handlers/action.js, app/src/handlers/jira.js, app/src/domain/record.js, app/src/index.js, app/test/record.test.js
**Proof:** `cd app && npm test && npm run lint` passes; asking Decision Hook in Rovo chat to record a decision stores it on the issue and displays it on the panel

**What to build:** A Jira user asks the Decision Hook Rovo agent in chat to record a decision on an issue, running under `asUser()` (D-20).

- [ ] `record-decision` Rovo action (`actionVerb: CREATE`) is declared in `app/manifest.yml` and attached to `decision-agent`
- [ ] Handler resolves `issueKey` (from input or issue context) using `jiraAsUser` (`asUser()`, D-20) and checks `ADD_COMMENTS` permission
- [ ] Secured/unreadable issues and unauthorized users are refused (D-6, D-21)

## Test plan (added by /dev:implement-ticket)

## Result
