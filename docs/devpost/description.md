# Decision Hook

Category: Apps for Software Teams

## The problem

Software teams make architectural and product decisions inside Jira comments, design reviews, and meetings. Weeks later, those decisions are buried. According to Atlassian's State of Teams 2025 report, knowledge workers spend about 25% of their time searching for information. When a new engineer opens a ticket, or when a coding agent such as Claude Code writes a plan, neither knows what the team already agreed to. Teams repeat the same debates or ship work that contradicts an active decision.

Existing Jira decision logs are manual lists. They do not capture decisions from normal comment threads, do not warn when a new issue conflicts with an active decision, and do not expose project decisions to coding agents.

## What Decision Hook does

Decision Hook is a Jira Forge app that keeps a project's decisions next to the work and checks new work against them.

- **Capture decisions where teams already work.** Start any Jira comment with `Decision:` (first line is the decision, following lines are the reason), click **Record decision** in the issue panel, ask the Decision Hook Rovo agent in chat, or call the `record-decision` MCP tool from Claude Code. Each decision stores its text, reason, author, date, source issue, labels, components, and status (`active` or `superseded`).
- **Keep history honest.** Editing a `Decision:` comment updates the stored decision while keeping the original author, date, and status. Deleting the comment keeps the decision record and marks its source comment as deleted. Only a person in the issue panel can mark an active decision as **Superseded** and record its replacement; neither the Rovo agent nor MCP tools can supersede an existing decision.
- **Warn on possible conflicts.** Whenever an issue is created or its summary, description, labels, or components change, Decision Hook checks active decisions in the same project. Stage 1 uses fast rules (shared component, shared label, or at least two shared English keywords) to pick up to three candidates. Stage 2 is an optional site-wide Forge LLM switch (off by default, controlled by a project admin) that asks Atlassian-hosted Claude to drop non-conflicting candidates and rank the rest. If the switch is off or the LLM call fails, the rule-based matches stay.
- **Learn from dismissals.** Clicking **Not a conflict** in the issue panel hides that specific issue-and-decision pair permanently without hiding other conflicts.
- **Project overview and one-click demo data.** The **Decision Hook** project page lists active decisions, open conflicts, and supersede history, along with the LLM re-score toggle and idempotent **Seed demo data** / **Delete demo data** buttons so evaluators can test every flow on a clean project in seconds.
- **Ask why in Rovo, check before coding via MCP.** Team members can ask the Decision Hook Rovo agent what the project decided and why. Coding agents connect to the Forge MCP server (`rovo:mcp`) to list decisions, check planned work for conflicts before editing code, and record new decisions.
- **Privacy and permissions built in.** Decision Hook runs entirely on Atlassian's Forge platform (Runs on Atlassian) with no external network permissions. Decisions from restricted comments or issues with a security level are never captured, and if a comment or issue is restricted later, that decision is hidden from the panel, project page, Rovo agent, MCP tools, and LLM re-score calls.

## How to try it

1. Install Decision Hook on a Jira site using the production Sharing link (site admin required; Jira only, no Confluence needed).
2. Open any project, select **Decision Hook** in the left sidebar, and click **Seed demo data**.
3. Open the seeded GraphQL issue to see the **Possible conflict** warning against the active REST API decision in the right-hand Decision Hook panel.
4. Comment `Decision: Use PostgreSQL for the orders service` on an issue and watch it appear in the panel without reloading the page.
5. Open Rovo chat, pick **Decision Hook**, and ask "What has this project decided?".
6. Enable MCP tools in Atlassian Administration (**Connected apps > decision-hook > Details > TOOLS > Expose tools to MCP-compatible apps**), connect Claude Code to the Forge MCP URL, and run `get-decisions-for`, `check-against-decisions`, and `record-decision`.
