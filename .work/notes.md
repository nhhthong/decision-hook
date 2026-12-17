# Notes (format: see workflow.md)
D-1 | 2026-12-17 | decision | E3 | ASK: how is a conflict detected -> see docs/adr/0001-two-stage-conflict-detection.md.
D-2 | 2026-12-17 | decision | E6 | ASK: which identity do MCP tools use -> see docs/adr/0002-mcp-runs-as-app-within-one-project.md.
D-3 | 2026-12-17 | decision | E1 | ASK: how far does a decision reach -> one project: matches how teams work and bounds permissions. Rejected: site-wide, per epic.
D-4 | 2026-12-17 | decision | E2 | ASK: what does a Decision: comment hold -> text after the prefix on the first line is the decision, the rest is the reason. Rejected: required Reason: field, LLM extraction.
D-5 | 2026-12-17 | decision | E2 | ASK: what happens on comment edit or delete -> an edit updates the same decision (keyed by comment id; the event fires on create and edit); delete keeps the decision. Rejected: new decision per edit, delete with the comment.
D-6 | 2026-12-17 | decision | E2 | ASK: capture from hidden content -> no: do not request restricted-comment scopes, and skip issues that have a security level. Rejected: capture and filter on display.
D-7 | 2026-12-17 | decision | E3 | ASK: when is an issue checked -> on create, and on change of summary, description, labels or components; never against a decision taken from that same issue. Rejected: check on every update.
D-8 | 2026-12-17 | decision | E3 | ASK: what does Not a conflict do -> permanently hides that decision and issue pair. Rejected: tuning rules from feedback, reopening on edit.
D-9 | 2026-12-17 | decision | E2,E6 | ASK: who can supersede -> only a person in the UI; record_decision from MCP adds an active decision marked with its source and cannot supersede. Rejected: proposed status with approval, automatic supersede.
D-10 | 2026-12-17 | decision | E3 | ASK: which language does keyword matching cover -> English only (submission is in English). Rejected: multilingual tokenizing.
D-11 | 2026-12-17 | decision | E0 | Deploys in E0: the user approved the plan that lets the agent deploy to development without asking; production deploys still ask each time. Rejected: ask for every deploy.
N-1 | 2026-12-17 | note | #5,gotcha | Forge CLI 14.2.0 rejects app.rovo and nodejs26.x. Use npx -y -p node@24 -p @forge/cli@16.2.0 -c 'forge <cmd>'.
D-12 | 2026-12-17 | decision | E0,#6,R5.4 | MCP endpoint is https://mcp.atlassian.com/forge/<appId>: it works from Claude Code (development). Rejected: /forge/v1/{appId}, 404.
D-13 | 2026-12-17 | decision | E0,#6,R5.6 | An MCP invocation carries the caller account id in context.principal, so tools run as app and check that account can browse the project (ADR 0002). Rejected: asUser().
D-14 | 2026-12-17 | decision | E0,#6,O-6 | The "MCP with Rovo turned off" check moves to M5: it changes site settings and the Rovo agent needs Rovo now. Rejected: turn Rovo off during the spike.
- D-15 | decision | E7,O-1,R8.1 | Keep Teamwork Graph (F8), issue panel only, under three conditions: core F1-F6 is built first and F8 last; by the end of 2026-12-19 a query returns real data on the dev site; if either fails, its scopes are removed before the install link is created on 2026-12-20. Rejected: drop F8 (theme names Teamwork Graph); keep it unconditionally.
- D-16 | decision | E7,O-2,R9.1 | Drop Confluence (F9), including the optional Confluence capture in F1: extra work and scopes, and a two-product link makes judges install on both. Rejected: keep F9 as an optional layer.
- D-17 | decision | epic:core-m2,R11.1 | Production code is a new Forge app "decision-hook" in app/: clean name and no spike installs or scopes; spike/ stays as reference. ASK: which app -> new app (user agreed). Rejected: reuse the spike app id; app at the repo root.
- D-18 | decision | epic:core-m2 | During M2 development deploys, installs and upgrades on the dev site run without asking (user approved); production deploys still ask each time. Rejected: ask for every deploy.
