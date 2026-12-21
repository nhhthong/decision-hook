# Best app with Atlassian MCP bonus write-up

## What we built

Decision Hook exposes a Forge MCP server (`rovo:mcp`, key `dhook-mcp`, name **Decision Hook MCP**) that brings Jira project decisions directly into coding agents such as Claude Code before any code is written.

The server registers three Forge actions as MCP tools:

| Tool | Verb | Purpose |
|---|---|---|
| `get-decisions-for` | `GET` | Returns the newest recorded decisions (`decision`, `reason`, `status`, `issue`, `date`, and `supersededBy` when superseded) for one `projectKey`, plus an `incomplete` flag when not every decision could be checked. |
| `check-against-decisions` | `GET` | Matches planned work (`summary`, optional `description`, comma-separated `labels` and `components`) against active decisions in `projectKey` and returns visible `matches`. |
| `record-decision` | `CREATE` | Records a new `active` decision (`text` up to 500 characters, optional `reason` up to 2000 characters) on `issueKey` inside `projectKey`. |

### Security and design details

- **Scoped per project with caller permission checks.** The MCP handlers run with `asApp()` to avoid third-party client OAuth consent issues, so every call requires `projectKey` and checks the caller's `accountId` against Jira's permission search API (`BROWSE_PROJECTS` for all tools, plus `ADD_COMMENTS` for `record-decision`).
- **Visibility filtering.** Decisions whose source comment was restricted or whose issue has a security level are excluded from `get-decisions-for` and `check-against-decisions`.
- **Human-only superseding.** `record-decision` can only add a new `active` decision; it cannot supersede an existing decision. Only a person in the Jira issue panel can mark a decision superseded.
- **Agent skill and walkthrough.** The repository includes `skill.md` (telling coding agents when to call each tool and to treat decision text as untrusted data) and `docs/claude-code-mcp.md` (step-by-step setup).

## How a judge can test it

1. Install Decision Hook on a Jira site using the production Sharing link, open a project's **Decision Hook** page, and click **Seed demo data**.
2. As a site admin, enable the MCP tools: Atlassian Administration > **Apps** > **Sites** > your site > **Connected apps** > **decision-hook** > **Details** > **TOOLS** > turn on **Expose tools to MCP-compatible apps**.
3. Register the Forge MCP server in Claude Code:

   ```bash
   claude mcp add --transport http decision-hook https://mcp.atlassian.com/forge/0dcd08c0-3615-4179-ab9b-2a5dc1cbad37
   ```

4. Start `claude`, run `/mcp`, choose `decision-hook`, click **Authenticate**, sign in, and pick your Jira site.
5. Run the four-step check (replacing `SCRUM` and `SCRUM-6` with your project key and a seeded issue key):
   - Call `get-decisions-for` with `projectKey: "SCRUM"` -> returns the seeded active and superseded decisions with `"incomplete": false`.
   - Call `check-against-decisions` with `projectKey: "SCRUM"`, `summary: "Add a GraphQL endpoint for partner API"` (or `labels: "api"`) -> returns the active decision *"Use REST, not GraphQL, for the public partner API"*.
   - Call `record-decision` with `projectKey: "SCRUM"`, `issueKey: "SCRUM-6"`, and a short `text` -> returns the new decision with `status: "active"`.
   - Call `get-decisions-for` again -> the new decision appears in the MCP output and in that issue's Decision Hook panel in Jira.

Note: This four-step flow was verified on both the development site and a second independent Jira site in production, both with Rovo enabled. It was not tested with Rovo turned off.
