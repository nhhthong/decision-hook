# Technology explanation

Decision Hook is built entirely on Atlassian Forge (`nodejs26.x`, `arm64`, Runs on Atlassian) for Jira Cloud (`app.compatibility.jira.required: true`), with no external servers and no `permissions.external` declarations in `app/manifest.yml`.

## Forge modules used

| Forge module | Key | Role in Decision Hook |
|---|---|---|
| `jira:issueContext` | `decision-hook-panel` | Native UI Kit 2 (`@forge/react`) right-column panel showing active decisions, **Suggested decisions** (`Approve`, `Approve and replace`, `Reject`), **Possible conflict** warnings (`Not a conflict`), `Supersede`, `Retire`, clickable `/browse/<key>` links, and live refresh via `events.on('JIRA_ISSUE_CHANGED')`. |
| `jira:projectPage` | `decision-hook-project` | Native UI Kit 2 tabbed project overview (`Decisions`, `Suggested decisions`, `Open conflicts`, `Supersede history`) with live count badges, instant client-side filter, clickable issue links, and idempotent 32-ticket **Seed demo data** / **Delete demo data**. |
| `trigger` | `issue-check`, `decision-comment`, `comment-check`, `decision-comment-deleted` | Handles issue create/update, comment capture/extraction, comment conflict checks, and comment deletion. Issue and comment triggers use `filter.ignoreSelf: true`. Done tickets (`statusCategory.key = done`) are skipped and lose open conflict rows. |
| `consumer` + `@forge/events` | `recheck-consumer` (queue `recheck`, 300s timeout) | Background async job triggered when a decision is approved or superseded; searches open tickets via JQL and scores batches of 10 with Forge LLM, failing closed with no keyword spam. |
| `llm` | `main-llm` (`claude`) | Powers conflict re-scoring (`rerank.js`), natural-language comment extraction (`extract.js`), and background re-checks (`recheck.js`) via `@forge/llm` with structured tool schemas and a site-wide 300-calls/hour budget (`@forge/kvs`). |
| `rovo:agent` | `decision-agent` | Decision Hook Rovo agent backed by `list-decisions` and `record-issue-decision` running as the asking user (`asUser()`). |
| `rovo:mcp` | `dhook-mcp` | Forge MCP server exposing `get-decisions-for`, `check-against-decisions`, and `record-decision` (which creates a pending suggestion for human review) over Streamable HTTP + OAuth 2.1. |
| `app.storage.entities` | `decision`, `conflict`, `suggestion`, `dismissal` | Site-isolated Forge custom entities with `by-issue`, `by-project`, and `by-decision` range indexes. |

The manifest declares `app.rovo` metadata (`tag: decision`) and requests four scopes: `read:jira-work`, `write:jira-work`, `read:jira-user`, and `storage:app`. The codebase ships with 228 automated tests (`node --test`), clean ESLint, and clean `forge lint`.
