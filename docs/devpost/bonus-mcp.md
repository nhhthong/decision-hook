# Best app with Atlassian MCP bonus write-up

## What we built

Decision Hook exposes a Forge MCP server (`rovo:mcp`, key `dhook-mcp`, name **Decision Hook MCP**) over Streamable HTTP + OAuth 2.1 so coding agents like Claude Code, Cursor, or Antigravity can check Jira project decisions before writing a line of code.

| Tool | Verb | Purpose |
|---|---|---|
| `get-decisions-for` | `GET` | Lists the newest decisions (`decision`, `reason`, `status`, `issue`, `date`, `supersededBy`) for one `projectKey`, with an `incomplete` flag if not every decision could be searched. |
| `check-against-decisions` | `GET` | Matches planned work (`summary`, optional `description`, `labels`, `components`) against active decisions in `projectKey` and returns visible `matches`. |
| `record-decision` | `CREATE` | Proposes a new decision on `issueKey` inside `projectKey` as a **pending suggestion**; a human approves or rejects it on the Jira issue panel before it becomes active. |

### Security and guardrails

- **App-identity MCP with explicit caller permission checks.** External MCP clients can hit OAuth consent issues with `asUser()`, so handlers run with `asApp()`, require a `projectKey`, and verify `context.accountId` against Jira's user permission API (`BROWSE_PROJECTS`, plus `ADD_COMMENTS` for `record-decision`).
- **Visibility filtering.** Decisions from restricted comments or secured issues are filtered out via `sourceVisible` before returning results.
- **Human-in-the-loop.** Coding agents can read decisions, check plans, and propose pending suggestions, but only a human in Jira can approve, supersede, or retire a decision.

## How a judge can test it

1. Install Decision Hook using the production Sharing link, open a project's **Decision Hook** tab, and click **Seed demo data** (creates 32 realistic tickets).
2. As a site admin, turn on MCP tools: Atlassian Administration > **Apps** > **Sites** > your site > **Connected apps** > **decision-hook** > **Details** > **TOOLS** > **Expose tools to MCP-compatible apps**.
3. Add the server in Claude Code:

   ```bash
   claude mcp add --transport http decision-hook https://mcp.atlassian.com/forge/0dcd08c0-3615-4179-ab9b-2a5dc1cbad37
   ```

4. Start `claude`, run `/mcp`, choose `decision-hook`, authenticate via OAuth, and pick your Jira site.
5. Test with your project key (for example `SCRUM`):
   - Call `get-decisions-for` with `projectKey: "SCRUM"` -> returns the seeded decisions with `"incomplete": false`.
   - Call `check-against-decisions` with `projectKey: "SCRUM"` and `summary: "Add an Elasticsearch index for order search"` -> matches *"Use PostgreSQL full-text search, not Elasticsearch"*.
   - Call `record-decision` with `projectKey: "SCRUM"`, an `issueKey` you can comment on, and a short `text` -> creates a pending suggestion that appears in **Suggested decisions** for human review.

Note: Verified end-to-end on both the development site and an independent second Jira site in production (`vnj-ss`), both with Rovo enabled. Not tested with Rovo turned off.
