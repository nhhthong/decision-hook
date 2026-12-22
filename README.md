# Decision Hook

Decision Hook is a Forge app for Jira. It records the decisions your team writes down, flags new issues that go against an active decision, and answers "what did we decide, and why?" in Rovo chat and Claude Code.

[Watch the demo video (2:20)](https://youtu.be/xmzxm2SZV8w)

[Install it on your Jira site](https://developer.atlassian.com/console/install/0dcd08c0-3615-4179-ab9b-2a5dc1cbad37?signature=AYABeCTXXacuCtCRASCx8HvzQKkAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB%2BfyXWNtXXMrdbbd2Yk%2BiKgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDN0WOeaXdyNWpbUYmgIBEIA7sFXi%2FETMVLk9%2B42J8KGjDpWxAHFJrwnS8qTCk0BOEIfaVl3v3YG%2FMmaAGDhBEd5f00PqlIsItUQ64pYAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFAm4%2BcqAi%2BDlU0GeWTx0%2BeAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMZnUIX5ASlTCVU9ZfAgEQgDvU1HxU91DxfcFBFsHJ8SFdIaiZYGVz8zfHhRn65Q2Uz5qJ65hQMkH6gby2TWRs6U2abtQjUSS1J3GMAAAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAXyAqditEO5u0p4%2FpBJDzqwAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAypRwTp7TWU7jMZhJ8CARCAOwQbvU4Q2PR0XZldUNc9v8jWxbf0wyNGdqiRekeB3AOvtfaDaEtXOX8BUirppMwbj%2B7wB2e6jX4B6DDdAgAAAAAMAAAQAAAAAAAAAAAAAAAAAHZaVJE40D4d3WpNV4pfWKr%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJR0UYWokUO6Ro9bboiUvo7klaIJlBNQoglP4MzH6oHGvKu6v87G8NS2etfI3ovNeo%2B1lg6FWXHf3knjhprXZx7UMc%3D&product=jira) (you need to be a site admin).

Codegeist 2026 entry in Apps for Software Teams, also up for the Best Agents (`rovo:agent`) and Atlassian MCP (`rovo:mcp`) bonuses.

## Why it matters

**The problem.** Software teams settle questions in Jira comments, and weeks later nobody remembers where. A teammate opens a ticket that goes against a decision, or a coding agent plans work the team already rejected. The team has the same debate again, or ships the contradiction.

**Who it is for.** Software teams that plan in Jira, and the coding agents that work with them.

**What is different.** A decision log only helps when people fill it in and remember to read it. Decision Hook picks decisions up from ordinary comments, a person approves them, and the warning appears on the new ticket itself. The same decisions reach Rovo chat and any MCP client before code is written.

## How it meets the Codegeist requirements

| Requirement | In this app |
|---|---|
| Built on Forge | Every module runs on Forge, with Forge storage and no external network calls |
| Integrates an Atlassian product | Jira: issue panel, project page, and issue and comment events. Rovo: agent and MCP tools |
| Theme: the right knowledge at the right time | Past decisions show up on the ticket, in chat and in the coding agent when new work touches them |
| Best Agents bonus | `rovo:agent` "Decision Hook" with two actions: list decisions and record a decision |
| Atlassian MCP bonus | `rovo:mcp` with three tools, see [MCP tools for Claude Code](#mcp-tools-for-claude-code) |

## What it does

- A comment that starts with `Decision:` or the Rovo agent creates a decision. A comment that says a decision was made (checked by the LLM), or one proposed by an MCP client, becomes a suggestion that a person approves or rejects in the issue panel. A suggestion that looks like it reverses an active decision asks "Replaces X?". A person can also mark a decision superseded or retired.
- When an issue that is not Done is created, edited or commented on, the panel lists active decisions it may conflict with, including decisions of its parent epic and of directly linked issues. "Not a conflict" hides a pair for good.
- When a decision is saved, open tickets of the project that go against it get the warning too, without anyone editing them.
- The project page lists active decisions, suggestions waiting for review, open conflicts and the history of superseded decisions, with a filter.
- The Decision Hook Rovo agent and three MCP tools read and record decisions from Rovo chat or Claude Code.

## Install

1. Open the install link, pick a Jira site you administer and accept the permissions: `read:jira-work`, `write:jira-work`, `read:jira-user` and `storage:app`. The app makes no external network calls (see [PRIVACY.md](PRIVACY.md)).
2. Open any issue. The Decision Hook panel is in the right column. On a fresh install it can start collapsed, so click it once.

Only Jira is needed. The app does not use Confluence.

## Try it

1. Open a project, choose **Decision Hook** in the project navigation and click **Seed demo data**. It creates demo issues and `Decision:` comments, including decisions that later issues go against. **Delete demo data** removes them.
2. Open the demo issue that goes against "Use REST, not GraphQL, for the public partner API". The panel shows that decision as a possible conflict.
3. On any issue, comment `Decision: Use PostgreSQL for the orders service`. It appears in the panel.
4. In Rovo chat, pick the Decision Hook agent and ask "What has this project decided?".

### LLM (always on)

Cue comments, ticket text and decisions go to the Atlassian-hosted Claude model (Forge LLM module); [PRIVACY.md](PRIVACY.md) lists what is sent. The model judges up to 20 candidate decisions the viewer can see, extracts decisions from comments, and re-checks open tickets when a decision is saved. The app pays for these calls, so a site may make 300 of them per hour. When the model cannot answer (error, timeout, a 429, or the hour's budget used up), the best 3 rule matches stay and the panel marks them "Not checked by the AI". A bulk check of open tickets stores nothing for a batch the model could not judge.

## MCP tools for Claude Code

| Tool | Does |
|---|---|
| `get-decisions-for` | Lists the newest decisions of one project (read only) |
| `check-against-decisions` | Checks planned work against a project's active decisions (read only) |
| `record-decision` | Proposes a decision on an issue; it counts only after a person approves it |

1. A site admin turns the tools on: Atlassian Administration > **Apps** > **Sites** > your site > **Connected apps** > **decision-hook** > **Details** > **TOOLS** > **Expose tools to MCP-compatible apps**.
2. Add the server to Claude Code:

   ```bash
   claude mcp add --transport http decision-hook https://mcp.atlassian.com/forge/0dcd08c0-3615-4179-ab9b-2a5dc1cbad37
   ```

3. Start `claude`, run `/mcp`, choose `decision-hook` and **Authenticate**. Sign in with an account of your site and pick that site.

The URL is the same for every environment; the site you pick at sign-in decides which installation you reach. Production tool names have no suffix.

### Four-step test

Seed the demo data first. Use your project's key for `SCRUM` and any issue you can comment on for `SCRUM-6`. Ask Claude Code to:

1. Call `get-decisions-for` with `projectKey` `SCRUM`. You should see the seeded decisions, each with a `status`, and `"incomplete": false`. The tool returns the newest 20 decisions, so a project with more shows `true`.
2. Call `check-against-decisions` with `projectKey` `SCRUM`, `summary` `Add a GraphQL endpoint for partner API` (or `labels` `api`). It should match "Use REST, not GraphQL, for the public partner API".
3. Call `record-decision` with `projectKey` `SCRUM`, `issueKey` `SCRUM-6` and a short `text`. It returns the new decision with `status` `pending`.
4. Open `SCRUM-6`: the panel lists it under Suggested decisions. Approve it, then call `get-decisions-for` again: it is in the list as `active`.

`record-decision` only proposes a decision: it stays pending until a person approves it in the issue panel, and only a person can supersede one. The tools run as the app, work inside one project per call and leave out decisions whose source comment is restricted. [skill.md](skill.md) tells an agent when to use each tool. [docs/claude-code-mcp.md](docs/claude-code-mcp.md) has the developer walkthrough.

### Does it need Rovo?

It was verified with Rovo on. The four-step test ran on a second Jira site, with a different account and organization from the development site, and Rovo was on there. It was not tested with Rovo off, so this README makes no claim about that case.

## How it is built

| Forge module | Used for |
|---|---|
| `jira:issueContext` | Issue panel: decisions, suggestions (approve, reject), possible conflicts, supersede, retire, Not a conflict |
| `jira:projectPage` | Project overview, demo data buttons |
| `trigger` | Issue created or edited, comment added or deleted |
| `consumer` (queue `recheck`) | Re-check of open tickets after a decision is saved |
| `llm` (`claude`) | Conflict judging, decision extraction and the re-check of open tickets, within an hourly budget |
| `rovo:agent` | Decision Hook agent, with `list-decisions` and `record-issue-decision` actions |
| `rovo:mcp` | The three MCP tools |
| Forge storage | Entities `decision`, `suggestion`, `conflict` and `dismissal`, kept per site |

Conflict detection has two stages: rules pick candidates (labels, components, keywords, parent epic, linked issues), then the LLM judges up to 20 of them. See [docs/adr/](docs/adr/).

## Development

You need Node.js `>=24.22.1`, `@forge/cli` (`npm install -g @forge/cli@latest`) and an Atlassian developer account with a Jira development site.

```bash
cd app
npm ci
npm test
npm run lint
forge lint
```

Deploy and install on a development site:

```bash
forge login
forge deploy -e development
forge install -e development   # first time only
```

Layout:

- `app/`: the Forge app (`manifest.yml`, `src/domain/`, `src/handlers/`, `src/resolvers/`, `src/frontend/`, `test/`)
- `GLOSSARY.md`: domain vocabulary
- `CLAUDE.md` and `docs/agents/`: coding rules, issue tracker and PR workflow
