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
D-15 | 2026-12-17 | decision | E7,O-1,R8.1 | Keep Teamwork Graph (F8), issue panel only, under three conditions: core F1-F6 is built first and F8 last; by the end of 2026-12-19 a query returns real data on the dev site; if either fails, its scopes are removed before the install link is created on 2026-12-20. Rejected: drop F8 (theme names Teamwork Graph); keep it unconditionally.
D-16 | 2026-12-17 | decision | E7,O-2,R9.1 | Drop Confluence (F9), including the optional Confluence capture in F1: extra work and scopes, and a two-product link makes judges install on both. Rejected: keep F9 as an optional layer.
D-17 | 2026-12-17 | decision | epic:core-m2,R11.1 | Production code is a new Forge app "decision-hook" in app/: clean name and no spike installs or scopes; spike/ stays as reference. ASK: which app -> new app (user agreed). Rejected: reuse the spike app id; app at the repo root.
D-18 | 2026-12-17 | decision | epic:core-m2 | During M2 development deploys, installs and upgrades on the dev site run without asking (user approved); production deploys still ask each time. Rejected: ask for every deploy.
N-2 | 2026-12-17 | note | #22,gotcha | `"type": "module"` in app/package.json breaks the Forge bundle (`out_namespaceObject is not a constructor` for `@forge/resolver`). Leave it out; Node 24 still runs the ESM tests.
I-1 | 2026-12-17 | issue | #22,gotcha | `ForgeKvsError ... semantic errors` (422 on entity/set) :: a custom entity refuses a value with attributes the manifest does not declare.
A-1 | 2026-12-17 | attempt | #22 | for I-1: declared every attribute and retried at once -> failed (the new schema was not yet in effect).
F-1 | 2026-12-17 | fix | #22,gotcha | for I-1: declare every stored attribute in manifest app.storage.entities; after deploy the new schema took about 3 minutes to apply (confirmed)
I-2 | 2026-12-17 | issue | #22,gotcha | EMPTY_PROPERTY_VALUE on entity set :: a custom entity refuses an empty string, so a one-line decision (reason '') was never saved; fake stores in tests accept it.
F-2 | 2026-12-17 | fix | #22,gotcha | for I-2: leave an empty attribute out of the value (confirmed)
N-3 | 2026-12-17 | note | #22,convention | a Forge event is redelivered only when the handler returns InvocationError from @forge/events; a thrown error is not retried.
N-4 | 2026-12-17 | note | #29,open | a comment restricted after capture stays on the panel; see issue #29.
N-5 | 2026-12-17 | note | #24,gotcha | jira:issuePanel does not appear on a fresh issue: a person adds it with the Apps button.
N-6 | 2026-12-17 | note | #24,gotcha | a new index on an entity with rows is listed ACTIVE by the CLI some minutes before the runtime can query it (INDEX_IN_CREATION_STATE).
D-19 | 2026-12-17 | decision | #25 | "Not a conflict" is stored for any active or past decision of the issue's project, shown or not, by anyone who can view the issue; the first person and time are kept. Why: a click from a stale panel must not be lost.
D-20 | 2026-12-17 | decision | #23 | The Rovo action reads Jira with asUser(): project and every source issue. Rejected: asApp() plus a permission check for the principal, which repeats Jira's rules. MCP stays asApp (D-13): do not reuse this action for it.
D-21 | 2026-12-17 | decision | #26,R1.2 | ASK: who may record from the panel form -> a person who may comment on the issue, the same right a Decision: comment needs. Rejected: anyone who can view the issue. In the #26 code only, not merged.
D-21 | 2026-12-17 | decision | #26,R1.2 | ASK: who may record from the panel form -> a person who may comment on the issue, the same right a Decision: comment needs. Rejected: anyone who can view the issue. Merged and verified on dev site.
N-7 | 2026-12-18 | note | #39,mcp,forge | Forge manifest function keys are capped at 23 characters (`mcp-get-decisions-for`).
N-8 | 2026-12-18 | note | #40,mcp,forge | Forge action inputs only support boolean/integer/number/string, so labels and components use comma-separated strings in manifest.yml.
N-9 | 2026-12-18 | note | #39,worktree,convention | Fresh git worktrees lack app/node_modules; symlink app/node_modules from the main checkout before running npm test or npm run lint.
N-10 | 2026-12-18 | note | #39,#43,forge,gotcha | New Jira REST endpoints in jira.js must match permissions.scopes in app/manifest.yml (e.g. /rest/api/3/user/permission/search requires read:jira-user) and unique action keys across Rovo and rovo:mcp.
