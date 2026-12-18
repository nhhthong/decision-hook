# Brief: ui-optional-m4 (M4: optional layers and UI)

## Goal
Finish the user-facing layer before production (M5): a project overview page, empty/error/loading states, a seed/delete demo-data button, an optional Forge LLM rerank of conflict candidates and an optional Teamwork Graph context on the issue panel. Milestone "done when": from an empty site, press seed and walk the whole demo script with no error. Deadline 2026-12-19 23:00.

## Requirements
- `R3.1` (✅): spec F3, project page lists decisions, open conflicts, supersede history
- `R3.2` (✅): milestone M4 E4, empty, error and loading states (project page and issue panel)
- `R6.1` (✅): spec F6, buttons to create and delete `dh-demo` data, rerunnable without error
- `R7.1` (✅): spec F7, LLM re-ranks the top 3 conflict candidates by meaning; a switch; off or failing falls back to rules
- `R7.2` (✅): spec F7, manifest `llm` module, key `main-llm`, model `claude`
- `R8.1` (✅, conditional D-15): spec F8, Teamwork Graph context on the issue panel only
- `R9.1`: dropped (D-16), no ticket
- `R12.12` (⚠️ O-8): add a payment method before 2027-01-01; the user owes it, no ticket

## Binding decisions and notes
- `D-15`: keep Teamwork Graph, issue panel only, F8 built last; if no query returns real data on the dev site by the end of 2026-12-19, remove its scopes before the install link on 2026-12-20.
- `D-16`: no Confluence.
- `D-10`: keyword matching is English only. `ADR-0001`: two-stage detection, rules first (shared component, shared label or two shared keywords, best three).
- `O-8`: a payment method is needed before the LLM layer can be tried (milestone M4, `[CHỜ BẠN]`). The user adds it; the agent never enters payment details.
- `O-9`: panel stays `jira:issuePanel` (N-5: a person adds it with the Apps button) or moves to `jira:issueContext`; not decided.
- `D-6`: nothing from restricted comments or secured issues may be shown. `D-5`: a decision from a deleted comment stays visible. `D-19`: "Not a conflict" is stored per decision.
- `D-2` / `ADR-0002`: MCP is asApp within one project. `D-20`: Rovo and panel read Jira as the user.
- Spike #9: `@forge/llm` works from a UI Kit resolver on development (`chatMs` 1137, tool call parsed from `arguments` JSON). `claude-haiku-5-5` is listed but not tried. Adding the `llm` module made a new major version (`forge deploy --approve MAJOR_VERSION_RULE`).
- Spike #10: `api.asUser().requestTeamworkGraph` from a resolver, query `jiraWorkItemLinkedExternalPullRequests`, scopes `read:graph:issue:jira` and `read:graph:pull-request:external`: HTTP 200, 241 ms, `edges: []`. Real data unproven. Preview API, user identity only. Whether an org admin must install is unverified (docs disagree). New scopes need `forge install --upgrade --confirm-scopes`.
- N-7: manifest function keys max 23 characters. N-8: Forge action inputs are boolean/integer/number/string only. N-10: a new Jira REST endpoint must match `permissions.scopes`.
- `spike/` is reference code only (D-17).

## Code map
- `app/manifest.yml`: modules `jira:issuePanel` (`decision-hook-panel`, UI Kit, resolver `resolver`), triggers (`issue-check`, `decision-comment`, `decision-comment-deleted`), `rovo:agent`, `rovo:mcp` (`dhook-mcp`), entity `decision`. Scopes: `read:jira-work`, `read:jira-user`, `storage:app`. No `jira:projectPage`, no `llm`, no graph scopes.
- `app/src/frontend/index.jsx` (212 lines): the issue panel UI. `app/src/resolvers/index.js`: `list`, `dismiss`, `record`, `supersede`.
- `app/src/domain/`: `candidates.js` (`findCandidates`, rules), `check.js`, `panel.js` (`panelData`), `list.js`, `record.js`, `supersede.js`, `dismiss.js`, `visible.js`, `capture.js`, `decision.js`, `mcp.js`.
- `app/src/handlers/`: `issue.js` (runs conflict detection on issue events), `jira.js` (`jira` asApp, `jiraAsUser`), `comment.js`, `action.js`, `mcp.js`, `retry.js`. `app/src/store/`: `decisions.js`, `conflicts.js`, `dismissals.js`, `all.js`.
- Seed label for demo data: `dh-demo` (spec F6).
- Test and lint: `cd app && npm test` (94 pass), `cd app && npm run lint`. Deploy: `cd app && forge deploy -e development` (deploys during M4 still need the user's approval: Always pause).
- Dev site `one-atlas-hlkp`, project `DESIGN` with real issues DESIGN-1, DESIGN-2, DESIGN-8.

## Constraints
- Vertical slices only: each ticket crosses layers and is verifiable alone, fits one session.
- Infrastructure (a module, a scope) arrives with the first ticket that needs it.
- No PR size cap (`workflow.md`). Ticket ids in drafts are `T-n`.
- Optional layers each have a switch and a fallback (milestone M4).
