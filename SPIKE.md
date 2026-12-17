# Spike findings

## 1. Hello-world (#5)

Status: done. Deployed (2.1.0) with `app.rovo` and `nodejs26.x`, installed; the panel renders on a dev-site issue (frontend text and resolver reply). The 2.1.0 deploy took 42 s.

| Step | Command | Result | Time |
|---|---|---|---|
| Create | `forge create -t jira-issue-panel-ui-kit -d spike -s <developer-space-id> -y decision-hook-spike` | app registered, three environments | 203 s |
| Deploy | `forge deploy -e development --non-interactive` | version 2.0.0 deployed | 43 s |
| Install | `forge install --demo-site -p jira -e development --confirm-scopes --non-interactive` | installed on the dev site, Up-to-date | 54 s |

Findings:

- `forge create` requires a Developer Space; only the account owner can create one.
- CLI 14.2.0 rejects the template's own `nodejs26.x` runtime and `app.rovo` ("app should NOT have additional property 'rovo'"); `--no-verify` does not skip it. CLI 16.2.0 accepts both.
- CLI 16.2.0 needs Node `^22.23.4 || ^24.22.1 || >=26.12.1` and keeps the login in a file, so it does not see a 14.2.0 login: `forge login` has to be run again. Run it as `npx -y -p node@24 -p @forge/cli@16.2.0 -c 'forge <command>'`.

## 2. MCP tool (#6)

Status: works on development and production. "Rovo turned off" not tried (deferred to M5, D-14).

- `forge deploy -e development` with a `rovo:mcp` module, then an admin enables tools: Atlassian Administration > Apps > Sites > site > Connected apps > app details > Tools > "Enable tools" (one switch per app).
- `claude mcp add --transport http <name> https://mcp.atlassian.com/forge/<appId>`, then `/mcp` for OAuth. The tool appears as `<action-key>_development`.
- O-4: `/forge/<appId>` works (401 before sign-in). `/forge/v1/{appId}` answered 404, and `claude mcp list` reports "Failed to connect — MCP endpoint not found".
- O-5: the invocation carries the caller's account id (`context.principal`); presence checked, value not compared. Output of `dhook-echo` with message `decision-hook spike 6` (no account id in `context` itself, so it came from `principal`):

```json
{"message":"decision-hook spike 6","payloadKeys":["message","context"],"payloadContextKeys":["cloudId","moduleKey","userAccess"],"contextKeys":["principal","installContext","installation","workspaceId"],"hasAccountId":true}
```

- Production (2.0.0): same steps with `-e production`; the tool appears as `<action-key>` with no suffix and returns the same invocation fields. Tools have to be enabled again for the production installation.

## 3. Issue-updated trigger (#7)

Status: done, on development. Scopes: `read:jira-work`, `write:jira-work` (new scopes made a new major version: `forge deploy --approve MAJOR_VERSION_RULE`, then `forge install --upgrade`).

Delay from `issue.fields.updated` to the function running, five edits of the summary in the Jira UI, as logged by the trigger with `ignoreSelf: true`:

| Try | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| ms | 2449 | 805 | 792 | 773 | 749 |

- The first try was the slowest (likely a cold start, not checked).
- Loop: the function added a label. The trigger with `ignoreSelf: true` did not receive that change; a second trigger without it did, once, with `selfGenerated: true`. No further events: adding a label that is already there changes nothing.
- `selfGenerated` was `false` for the edits made by a person. It is now in the Forge events reference.
- Event payload keys: `issue`, `customFields`, `changelog`, `associatedUsers`, `skippedCustomFieldIds`, `atlassianId`, `customFieldsStatus`, `jiraEventTypeName`, `eventType`, `selfGenerated`, `permissions`, `timestamp`, `context`.
- The payload says which fields changed: `changelog.items[].field` (`summary`, `labels`).
- The expression filter `event.issue.key == 'DESIGN-1'` let that issue through; that it blocks other issues was not tested.

## 4. Jira and Confluence sharing data (#8)

Status: works on development.

- One app, `app.compatibility`: Jira `required: true`, Confluence `required: false`. Install in Jira first, then `forge install -p confluence` connects Confluence under the same installation ID.
- A custom entity (`app.storage.entities`, scope `storage:app`, `@forge/kvs`) written by the Jira issue panel was read by a `confluence:globalPage`: both showed `DESIGN-1 at 2026-12-17T06:43:46.250Z`.
- The record is read by key. The one declared index was `ACTIVE` when checked right after deploy; an entity without an index was not tried.
- Whether an install link lets an admin skip Confluence was not tested.

## 5. Forge LLM (#9)

Status: works on development. `llm` module (`main-llm`, model `claude`), `@forge/llm` called from a UI Kit resolver. The module made a new major version (`forge deploy --approve MAJOR_VERSION_RULE`); `forge install --upgrade` needed no new consent step.

One run, from the "Run LLM check" button on the Confluence page:

- `list()`: active `claude-haiku-4-5-20251001`, `claude-haiku-5-5`, `claude-sonnet-4-6`, `claude-sonnet-5`, `claude-sonnet-5-5`, `claude-opus-4-6`, `claude-opus-4-7`, `claude-opus-4-8`, `claude-opus-5`, `claude-opus-5-5`; deprecated `claude-sonnet-4-5-20250929`.
- `chat()` on `claude-haiku-4-5-20251001` with `tool_choice` naming the tool: 1137 ms (1186 ms with `list()`), 699 input and 86 output tokens, no error.
- `finish_reason` was `tool_use`. `message.tool_calls[0].function.arguments` is a JSON string: `{"conflict":true,"reason":"..."}`.
- The spike took the first active Haiku in the list, so `claude-haiku-5-5` was not tried. Latency and verdict quality come from a single call.

## 6. Teamwork Graph (#10)

Status: the call works on development; no real data was read.

- Scopes, one per object type: `read:graph:issue:jira`, `read:graph:pull-request:external`. New scopes made a new major version; `forge install --upgrade --confirm-scopes` granted them.
- One click on "Run graph query" on `DESIGN-1`: `api.asUser().requestTeamworkGraph` from a UI Kit resolver, curated query `jiraWorkItemLinkedExternalPullRequests` plus `echo`. HTTP 200 in 241 ms, `echo` = `ok`, `edges: []`, no errors, no consent prompt.
- The empty list does not say why: the issue may have no linked pull request, or the rows may be unreadable. The docs say a missing scope or permission returns empty results, not an error.
- Org admin: unverified, the docs disagree. The [limitations page](https://developer.atlassian.com/platform/teamwork-graph/limitations-and-considerations/) says installing an app with Teamwork Graph scopes needs organization administrator permissions; the [scopes page](https://developer.atlassian.com/platform/teamwork-graph/scopes/) says the site admin grants the scope at install. An install by someone who is not an org admin was not tried, and the installing account's role was not recorded.
- Also from the docs: Preview API; calls run as a user, not as the app; at most 25 rows per page.

## Recommendation: F8 (Teamwork Graph) and F9 (Confluence)

The user decides (O-1, O-2). Both recommendations rest on the findings above and on five days to the deadline.

- **F8: drop.** Its usefulness is untested: one pull-request query on one issue returned an empty list, and people and pages were not queried. Installing may need an org admin (docs disagree, see above), which a judge may not be. The API is Preview and runs only as a user: the issue panel can call it, the update trigger and the MCP tool as built cannot. Cost of dropping: weaker fit with the contest theme, and no entry for the "Best apps with Teamwork Graph integration" prize.
- **F9: drop from the first release.** Sharing data between Jira and Confluence works (#8), but capturing decisions from pages is extra work and scopes. A share link that covers both products makes the installer install on both (`docs/resources/spec.md`, not tried here). Adding it after the install link exists would need admin approval again.
