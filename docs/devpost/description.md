# Decision Hook

Category: Apps for Software Teams

## The problem

Software teams make architectural and product decisions inside Jira comment threads every week, and a month later nobody remembers where those threads live. Atlassian's State of Teams 2025 report found that knowledge workers spend roughly 25% of their time searching for information. When a new engineer opens a ticket, or when a coding agent like Claude Code writes a plan, neither knows what the team already agreed to. People repeat the same debates or ship work that contradicts an active decision.

Existing Jira decision logs are manual lists. They expect people to fill out a form, do not pick up decisions written in ordinary comments, do not warn when a new ticket conflicts with an active decision, and do not expose project decisions to coding agents.

## What Decision Hook does

Decision Hook is a Jira Forge app that keeps a project's decisions next to the work, checks new tickets and comments against them with Forge LLM, and shares them with Rovo Chat and MCP coding agents.

- **Capture from normal comments, with human review.** Start a comment with `Decision:` to record it directly, or just write naturally in English (for example, "We decided to use custom hex values instead of the design system color tokens"). Forge LLM extracts the decision into a **Suggested decisions** queue on the issue panel and project page. If it spots an older decision on the same topic, it offers **Approve and replace**. Only a person can approve, supersede, or retire a decision, never the AI.
- **Keep history honest.** Editing a `Decision:` comment updates the stored decision while keeping the original author, date, and status. Deleting the comment keeps the record and flags its source comment as deleted. Active decisions can be superseded with a replacement or retired without one.
- **Two-stage conflict detection with Forge LLM.** Whenever an open ticket is created or edited (summary, description, labels, components, or status), or gets a new comment, Decision Hook checks active decisions in the same project (including parent epics and linked issues, and never checking Done tickets). Stage 1 rules pick up to 20 candidates; Stage 2 uses Atlassian-hosted Claude (capped at 300 calls per site per hour) to keep only real conflicts. If the model fails or the hourly budget runs out, the top three rule matches remain and are clearly marked "Not checked by the AI".
- **Background re-check on new decisions.** Approving or superseding a decision queues a Forge async job (`recheck`) that scans already-open tickets and flags newly created conflicts automatically.
- **Dismissals and "still valid?" checks.** Clicking **Not a conflict** hides that issue-and-decision pair permanently. If three different tickets dismiss the same decision, Decision Hook asks whether that decision is still valid and offers **Retire**.
- **Tabbed project overview and 32-ticket demo seed.** The **Decision Hook** project page organizes **Decisions**, **Suggested decisions**, **Open conflicts**, and **Supersede history** into clean Jira UI Kit 2 tabs with live count badges, instant search, clickable Jira issue links, and one-click **Seed demo data** (32 realistic tickets) / **Delete demo data**.
- **Rovo Chat and Atlassian Forge MCP.** Ask `@Decision Hook` in Rovo Chat what a project decided and why. Connect Claude Code, Cursor, Antigravity, or any MCP client over `rovo:mcp` to list decisions, check planned work before writing code, and propose new decisions as pending suggestions for human approval.
- **Runs on Atlassian with strict visibility checks.** Zero external network permissions (`permissions.external` is absent). Decisions from restricted comments or secured issues are never captured, and every read path re-checks `sourceVisible` before showing anything or calling Forge LLM.
