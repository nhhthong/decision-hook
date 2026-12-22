# Connecting Claude Code to Decision Hook via MCP

This guide explains how to deploy **Decision Hook**, enable its **Decision Hook MCP** (`dhook-mcp`) tools in Atlassian, connect Claude Code to the Forge MCP endpoint, and verify all three tools.

## Prerequisites

- `@forge/cli` installed and authenticated (`forge login`)
- A Jira Cloud site where you have site admin access (or an admin who can enable Connected apps)
- Claude Code CLI (`claude`) installed

## 1. Deploy the Forge app

From the `app/` directory, deploy the app (use `development` or `production` depending on your environment):

```bash
cd app
forge deploy -e development
```

If this is a fresh site, install the app:

```bash
forge install -e development
```

To deploy to production instead:

```bash
cd app
forge deploy -e production
```

## 2. Enable Decision Hook MCP in Atlassian Connected apps

Site admins must allow the MCP tools before clients can call them:

1. Open Atlassian Administration for your organization.
2. Open **Apps**, then **Sites**, choose your site, then **Connected apps**.
3. Choose **decision-hook** (app ID `0dcd08c0-3615-4179-ab9b-2a5dc1cbad37`), then **Details**.
4. Under **TOOLS**, turn on **Expose tools to MCP-compatible apps**, which enables the **Decision Hook MCP** tools (`get-decisions-for`, `check-against-decisions`, `record-decision`) for your users.

## 3. Connect Claude Code and complete OAuth consent

Add the Forge MCP endpoint (`https://mcp.atlassian.com/forge/<appId>`) to Claude Code:

```bash
claude mcp add --transport http decision-hook https://mcp.atlassian.com/forge/0dcd08c0-3615-4179-ab9b-2a5dc1cbad37
```

Then start Claude Code (`claude`) and run `/mcp` (or trigger a tool call) to open the Atlassian OAuth consent flow in your browser. Sign in and approve access for your Jira site.

The URL is the same for development and production. The site you choose at sign-in decides which installation you reach. Tool names carry a `_development` suffix on a development install and none on production.

## 4. Verify the 4-step workflow

Run these four checks in Claude Code against a Jira project you can browse (e.g. `DESIGN`) and a test issue you can comment on (e.g. `DESIGN-12`):

1. **List project decisions (`get-decisions-for`):**
   Ask Claude Code to call `get-decisions-for` with `projectKey: "DESIGN"`.
   Confirm it returns the project's recorded decisions (or an empty list) and `incomplete` status.

2. **Check planned work against active decisions (`check-against-decisions`):**
   Ask Claude Code to call `check-against-decisions` with:
   - `projectKey: "DESIGN"`
   - `summary`: short summary of planned work
   - Optional `description`, comma-separated `labels` (e.g. `"auth,api"`), and comma-separated `components` (e.g. `"backend"`)
   Confirm it returns matching active decisions under `matches`.

3. **Record a new decision (`record-decision`):**
   Ask Claude Code to call `record-decision` with:
   - `projectKey: "DESIGN"`
   - `issueKey: "DESIGN-12"`
   - `text`: short decision statement (up to 500 characters)
   - Optional `reason`: rationale (up to 2000 characters)
   Confirm it returns a `suggestion` with `status: "pending"`. A person must approve it in the Decision Hook panel of the issue.
   *(Note: By rule D-9, `record-decision` only proposes a decision and cannot supersede existing decisions; only a person in the Jira issue panel UI can supersede a decision.)*

4. **Approve and confirm (`get-decisions-for`):**
   Open `DESIGN-12`, find the suggestion in the Decision Hook panel and click **Approve**. Then call `get-decisions-for` with `projectKey: "DESIGN"` and verify the decision appears with `status: "active"`.
