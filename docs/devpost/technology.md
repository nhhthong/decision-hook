# Technology explanation

Decision Hook is built entirely on Atlassian Forge (`nodejs26.x`, `arm64`) for Jira Cloud (`app.compatibility.jira.required: true`). It runs on Atlassian's hosted infrastructure with no external servers and no `permissions.external` declarations in `app/manifest.yml`.

## Forge modules used

| Forge module | Key | Role in Decision Hook |
|---|---|---|
| `jira:issueContext` | `decision-hook-panel` | Native UI Kit (`@forge/react`) panel in the right column of every Jira issue. Shows the issue's decisions, possible conflicts, **Record decision**, **Supersede**, and **Not a conflict** controls. Subscribes to `events.on('JIRA_ISSUE_CHANGED')` from `@forge/bridge` to refresh automatically after comments or edits. |
| `jira:projectPage` | `decision-hook-project` | Native UI Kit project overview showing active **Decisions**, **Open conflicts**, and **Supersede history**, plus the site-wide **Re-score conflicts with an LLM** toggle and **Seed demo data** / **Delete demo data** buttons. |
| `trigger` | `issue-check`, `decision-comment`, `decision-comment-deleted` | Listens to `avi:jira:created:issue`, `avi:jira:updated:issue`, `avi:jira:commented:issue`, and `avi:jira:deleted:comment`. Issue and comment triggers use `filter.ignoreSelf: true` so app-authored demo actions do not trigger feedback loops. Transient Jira errors retry cleanly through Forge's retry wrapper. |
| `llm` | `main-llm` (`claude`) | Optional Stage 2 conflict re-scorer using `@forge/llm` (`chat()` with a forced `score_candidates` tool schema and a 10-second timeout). Off by default; controlled per site by a project administrator. |
| `rovo:agent` | `decision-agent` | Rovo agent **Decision Hook** backed by two Forge actions (`list-decisions` and `record-issue-decision`) that run as the asking user (`asUser()`). |
| `rovo:mcp` | `dhook-mcp` | Forge MCP server **Decision Hook MCP** exposing three tools (`get-decisions-for`, `check-against-decisions`, `record-decision`) for external MCP clients such as Claude Code. |
| `app.storage.entities` | `decision`, `conflict`, `dismissal` | Forge custom entities with `by-issue` and `by-project` range indexes on `createdAt` (and `by-issue` on `dismissedAt`), plus `@forge/kvs` for the site-wide LLM toggle and demo issue list. All storage is isolated per Jira site installation. |

The manifest also declares `app.rovo` metadata (`tag: decision`, description, keywords) and requests only four scopes: `read:jira-work`, `write:jira-work`, `read:jira-user`, and `storage:app`.

## Key architectural choices

1. **Two-stage conflict detection.** On issue create or edit (only when summary, description, labels, or components change), Stage 1 runs deterministic rules (shared component, shared label, or at least two shared English keywords with light stemming and stop-word filtering) to pick up to three active candidates. When the LLM toggle is on, Stage 2 sends only candidates the viewer can see to Atlassian-hosted Claude with a strict tool-call schema (`{ id, conflict, score }`). Any invalid response, timeout, or API error falls back to the Stage 1 rule matches so conflict detection never breaks.
2. **Permission and visibility enforcement across every path.** Restricted comments, internal Jira Service Management notes, and issues with a security level are ignored on capture. Before any stored decision is shown in the issue panel, project page, Rovo agent, MCP tools, or sent to the Forge LLM re-scorer, `sourceVisible` re-checks that the source issue and comment are still readable and unrestricted.
3. **App-identity MCP with explicit caller checks.** Because third-party MCP clients can hit consent issues with `asUser()`, the three `rovo:mcp` handlers run with `asApp()` and require a `projectKey`. Before reading or writing anything, each tool verifies `context.accountId` / `context.principal.accountId` against Jira's user permission search API (`BROWSE_PROJECTS`, plus `ADD_COMMENTS` for `record-decision`) and checks that the target issue belongs to that project and has no security level.
4. **Human-only superseding and prompt-injection guards.** Only a human clicking **Supersede** in the issue panel can replace an active decision (with rollback if saving the replacement fails). Both the Rovo agent prompt and the Forge LLM prompt explicitly treat decision and issue text as untrusted user data.
5. **Automated tests and verification.** The app ships with 141 automated unit and domain tests (`node --test`), ESLint checks, and `forge lint`, and was verified end-to-end on both the Codegeist development site and an independent second Jira site installed through the production Sharing link.
