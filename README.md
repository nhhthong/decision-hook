# Decision Hook

Decision Hook is an Atlassian Forge app for Jira. It captures the decisions your team writes down, warns when a new issue goes against an active decision, and answers "what did we decide, and why?" in Rovo chat and in coding agents such as Claude Code.

- **Capture:** a comment that starts with `Decision:`, the **Record decision** button, the Rovo agent, or an MCP client creates a decision. A person can mark a decision as superseded in the issue panel.
- **Warn:** when an issue is created or edited, the panel lists active decisions it may conflict with. **Not a conflict** hides a pair for good.
- **Ask:** the Decision Hook Rovo agent and three MCP tools read and record decisions from Rovo chat or Claude Code.

**[Install Decision Hook on your Jira site](https://developer.atlassian.com/console/install/0dcd08c0-3615-4179-ab9b-2a5dc1cbad37?signature=AYABeCTXXacuCtCRASCx8HvzQKkAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB%2BfyXWNtXXMrdbbd2Yk%2BiKgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDN0WOeaXdyNWpbUYmgIBEIA7sFXi%2FETMVLk9%2B42J8KGjDpWxAHFJrwnS8qTCk0BOEIfaVl3v3YG%2FMmaAGDhBEd5f00PqlIsItUQ64pYAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFAm4%2BcqAi%2BDlU0GeWTx0%2BeAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMZnUIX5ASlTCVU9ZfAgEQgDvU1HxU91DxfcFBFsHJ8SFdIaiZYGVz8zfHhRn65Q2Uz5qJ65hQMkH6gby2TWRs6U2abtQjUSS1J3GMAAAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAXyAqditEO5u0p4%2FpBJDzqwAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAypRwTp7TWU7jMZhJ8CARCAOwQbvU4Q2PR0XZldUNc9v8jWxbf0wyNGdqiRekeB3AOvtfaDaEtXOX8BUirppMwbj%2B7wB2e6jX4B6DDdAgAAAAAMAAAQAAAAAAAAAAAAAAAAAHZaVJE40D4d3WpNV4pfWKr%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJR0UYWokUO6Ro9bboiUvo7klaIJlBNQoglP4MzH6oHGvKu6v87G8NS2etfI3ovNeo%2B1lg6FWXHf3knjhprXZx7UMc%3D&product=jira)** (Sharing link; you must be a site admin)

Category: Apps for Software Teams. Bonus entries: Best Agents (`rovo:agent`) and Best app with Atlassian MCP (`rovo:mcp`).

## Install

You need a Jira Cloud site where you are a site admin.

1. Open the install link at the top of this page.
2. Choose your Jira site and accept the permissions. The app asks for four scopes: `read:jira-work`, `write:jira-work`, `read:jira-user` and `storage:app`. It declares no external network access. See [PRIVACY.md](PRIVACY.md).
3. Open any Jira issue. **Decision Hook** is in the right-hand column. On a fresh install the panel can start collapsed; click it once to expand.

Only Jira is needed. Confluence is not used.

## Try it

1. Open a project and choose **Decision Hook** in the project sidebar.
2. Click **Seed demo data**. It creates demo issues and demo `Decision:` comments, including a decision that a later issue goes against. **Delete demo data** removes them.
3. Open the demo issue that goes against "Use REST, not GraphQL, for the public partner API". The panel lists that decision as a possible conflict.
4. On any issue, write a comment such as `Decision: Use PostgreSQL for the orders service`. The decision appears in the panel and on the project page.
5. In Rovo chat, pick the **Decision Hook** agent and ask "What has this project decided?" or "Why did we make that decision?". It can also record a decision when you ask.

### Optional: LLM re-score (off by default)

A project administrator can turn on **Re-score conflicts with an LLM** on the project page. The setting applies to the whole site. With the switch on, when an issue is created or edited, the app sends up to 3 candidate decisions that the viewer can see, plus the issue text, to the Claude model hosted by Atlassian through the Forge LLM module. The model drops candidates it judges not to conflict. With the switch off, no issue or decision text goes to an AI model. If the call fails, the app keeps the rule-based result.

## Use the MCP tools from Claude Code

The app exposes three tools through the Forge MCP server (`rovo:mcp`):

| Tool | Use |
|---|---|
| `get-decisions-for` | List the newest decisions of one project. Read only. |
| `check-against-decisions` | Check planned work against the active decisions of one project. Read only. |
| `record-decision` | Record a new active decision on an issue. |

1. **A site admin enables the tools.** In Atlassian Administration, open **Apps**, then **Sites**, choose your site, then **Connected apps**, then **decision-hook**, then **Details**. Under **TOOLS**, turn on **Expose tools to MCP-compatible apps**.
2. **Add the server to Claude Code:**

   ```bash
   claude mcp add --transport http decision-hook https://mcp.atlassian.com/forge/0dcd08c0-3615-4179-ab9b-2a5dc1cbad37
   ```

3. **Sign in.** Start `claude`, run `/mcp`, choose `decision-hook` and choose **Authenticate**. In the browser, sign in with an account of your site and choose that site.

The URL is the same for every environment. The site you pick at sign-in decides which installation you reach. Tool names have no suffix on a production install.

### The four-step test

Seed the demo data first (see "Try it"). Replace `SCRUM` with the key of the project you seeded and `SCRUM-6` with any issue you can comment on. Ask Claude Code to:

1. Call `get-decisions-for` with `projectKey` `SCRUM`. Expect the seeded decisions, a `status` on each, and `"incomplete": false`.
2. Call `check-against-decisions` with `projectKey` `SCRUM` and `summary` `Add a GraphQL endpoint for orders`. Expect a match on "Use REST, not GraphQL, for the public partner API".
3. Call `record-decision` with `projectKey` `SCRUM`, `issueKey` `SCRUM-6` and a short `text`. Expect the new decision back with `status` `active`.
4. Call `get-decisions-for` again. Expect the new decision in the list. It also shows in the panel on that issue.

`record-decision` only adds an active decision. It cannot supersede one; only a person can do that in the issue panel. The tools run as the app, inside one project per call, and leave out decisions whose source comment is restricted. [skill.md](skill.md) tells an agent when to use each tool, and [docs/claude-code-mcp.md](docs/claude-code-mcp.md) has the developer walkthrough.

### Does it need Rovo?

Verified with Rovo on. The four-step test ran on a second Jira site, with a different account and organization from the development site, and Rovo was on for all apps there. It was not tested with Rovo turned off, so this README makes no claim about that case.

## How it is built

| Forge module | Role |
|---|---|
| `jira:issueContext` | Issue panel: decisions, possible conflicts, Record decision, supersede, Not a conflict |
| `jira:projectPage` | Project overview, demo data buttons, LLM switch |
| `trigger` | Issue created or edited, comment added or deleted |
| `llm` (`claude`) | Optional re-score of the top 3 conflict candidates |
| `rovo:agent` | Decision Hook agent with `list-decisions` and `record-issue-decision` actions |
| `rovo:mcp` | `get-decisions-for`, `check-against-decisions`, `record-decision` |
| Forge storage | Entities `decision`, `conflict`, `dismissal`, kept per site |

Conflict detection runs in two stages: rules pick candidates (labels, components, keywords), then the optional LLM layer judges the top 3. See [docs/adr/](docs/adr/).

## Development

### Prerequisites

- Node.js `>=24.22.1`
- `@forge/cli` (`npm install -g @forge/cli@latest`)
- An Atlassian developer account and Jira development site

### Local setup and checks

1. Clone the repository and move into the app directory:

   ```bash
   cd app
   npm ci
   ```

2. Run the unit tests, linter, and Forge manifest check:

   ```bash
   npm test
   npm run lint
   forge lint
   ```

### Deploy to a development site

1. Sign in to the Forge CLI:

   ```bash
   forge login
   ```

2. Deploy to the `development` environment from `app/`:

   ```bash
   cd app
   forge deploy -e development
   ```

3. Install the app on your Jira site (first time only):

   ```bash
   forge install -e development
   ```

   Open an issue: the **Decision Hook** panel is in the right-hand column, under the other fields. No extra click is needed.

### Repository layout

- `app/`: Forge app (`manifest.yml`, `src/domain/`, `src/handlers/`, `src/resolvers/`, `src/frontend/`, `test/`).
- `GLOSSARY.md`: Project domain vocabulary.
- `CLAUDE.md` and `docs/agents/`: Coding rules, issue tracker conventions, and PR workflow.
