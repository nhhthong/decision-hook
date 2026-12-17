You are running a risk spike for "Decision Hook", a Forge app for Atlassian Codegeist 2026 (deadline 22/12 12:00 PT). Forge CLI is installed and logged in. Dev site: https://one-atlas-hlkp.atlassian.net (install with `forge install --demo-site`).

Goal: answer these questions with evidence (commands run, output, timings). Write findings to SPIKE.md. Keep code minimal and throwaway.

1. Hello-world: `forge create` a Jira app with an issue panel, manifest includes `app.rovo` metadata. Deploy and install on the dev site.
2. MCP: add one `rovo:mcp` tool (e.g. echo) running as app identity. Deploy to PRODUCTION. Then STOP and tell me to enable the tool in Connected apps and accept OAuth. After I confirm, connect Claude Code to it; try both endpoint paths `/forge/<appId>` and `/forge/v1/{appId}`. Record which works and whether it still works with Rovo turned off.
3. Trigger: listen to `avi:jira:updated:issue` with `ignoreSelf: true` and an expression filter. Measure delay from edit to function run (5 tries). Have the function update the issue once and check whether it loops; check the undocumented `selfGenerated` field. Record whether the payload says which fields changed.
4. Forge LLM: add `llm` module (key `main-llm`, model `claude`). Call `list()` and record available models. Call `chat()` with a tool definition forcing output {conflict: boolean, reason: string}; record latency and errors. If it fails for lack of a payment method, record the exact error and stop this step.
5. Teamwork Graph: try one query; record required scopes and whether install needs org admin.
6. Jira + Confluence: one app with a module in each product; test sharing data via custom entities.

Rules: do not create a distribution/sharing link. Do not add licensing. Do not enter any payment details. Ask me before any step needing my account, consent or admin approval.
