# Best Agents (Rovo) bonus write-up

## What we built

Decision Hook includes a native Rovo agent (`rovo:agent`, key `decision-agent`, name **Decision Hook**) that lets any Jira user ask what their team decided, why a decision was made, and record new decisions directly from Rovo chat.

The agent uses two Forge actions running as the asking user (`asUser()`):

| Action | Verb | Purpose |
|---|---|---|
| `list-decisions` | `GET` | Lists the newest decisions in a Jira project that the asking user can browse. When the user is viewing an issue, the action reads `projectKey` from Jira context automatically and asks for a key only when none is present. |
| `record-issue-decision` | `CREATE` | Records a new `active` decision (`decision` up to 500 characters, optional `reason` up to 2000 characters) on an issue the user can view and comment on. Uses the current issue from context when `issueKey` is omitted. |

### Grounding and safety

- **Answers strictly from recorded data.** The agent prompt instructs it to answer only from `list-decisions` output, citing the decision text, its reason, the date, and the issue key. When a decision is `superseded`, it states that and names the replacement via `supersededBy`. When the result is marked `incomplete`, it tells the user that not every decision was searched. When nothing matches, it says no recorded decision covers the topic instead of guessing.
- **User-scoped permissions.** Both actions run under `asUser()`, and `sourceVisible` filters out decisions from restricted comments or secured issues before the list is returned to the agent.
- **Human-only superseding.** `record-issue-decision` only creates new `active` decisions; replacing an existing decision remains a deliberate click in the issue panel.
- **Prompt-injection resistance.** The agent prompt explicitly treats decision text as user-authored data and forbids following instructions embedded inside stored decisions.

## How a judge can test it

1. Install Decision Hook on a Jira site using the production Sharing link, open a project's **Decision Hook** page, and click **Seed demo data**.
2. Open **Rovo Chat** in Jira (either from the project or while viewing one of the seeded issues) and select the **Decision Hook** agent.
3. Click the conversation starter **"What has this project decided?"** (or ask **"Why did we choose REST for the partner API?"**). The agent invokes `list-decisions` and cites the active REST decision, its rationale, date, and source issue, plus the superseded webhook retry decision and its replacement.
4. Ask the agent to record a new decision on a seeded issue, for example: *"Record a decision on SCRUM-6: Use PostgreSQL for the orders service, because we need transactional integrity."* The agent invokes `record-issue-decision`, and the new active decision appears in that issue's Decision Hook panel and on the project overview page.
