# Best Agents (Rovo) bonus write-up

## What we built

Decision Hook includes a native Rovo agent (`rovo:agent`, key `decision-agent`, name **Decision Hook**) so anyone in Jira can ask what their team decided and why directly in Rovo Chat.

The agent uses two Forge actions running as the asking user (`asUser()`):

| Action | Verb | Purpose |
|---|---|---|
| `list-decisions` | `GET` | Lists the newest decisions in a Jira project that the asking user can browse, automatically using the current issue's project context when omitted. |
| `record-issue-decision` | `CREATE` | Records a new active decision on an issue the user can view and comment on. |

### Grounding and safety

- **Answers strictly from recorded data.** The agent prompt requires citing the decision, reason, date, and source issue from `list-decisions`. Superseded decisions name their replacement via `supersededBy`, retired decisions are reported as withdrawn, and incomplete results are disclosed explicitly.
- **User-scoped visibility and prompt-injection guards.** Both actions run under `asUser()`, filter restricted comments and secured issues via `sourceVisible`, and treat decision text strictly as untrusted user data.

## How a judge can test it

1. Install Decision Hook using the production Sharing link, open a project's **Decision Hook** tab, and click **Seed demo data**.
2. Open **Ask Rovo**, mention `@Decision Hook` (or select the **Decision Hook** agent), and ask: *"What has project SCRUM decided about search?"*
3. The agent calls `list-decisions` and cites *"Use PostgreSQL full-text search, not Elasticsearch"* with its reason (*"One less service to run."*), date, and source issue key.
