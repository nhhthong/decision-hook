#!/usr/bin/env bash
set -euo pipefail

REPO="nhhthong/decision-hook"

epic=$(gh issue create \
  --title "M3: AI and MCP" \
  --label "epic" \
  --body "$(cat <<'EOF'
Complete the Rovo agent (answer why, record a decision in chat) and deliver the 3 Forge MCP tools (`get_decisions_for`, `check_against_decisions`, `record_decision`) with `skill.md`, Claude Code connection guide, and 4-step MCP verification on the dev site.

Requirements: R4.1, R4.2 (done in #23), R4.3, R5.1, R5.2, R5.3, R5.4, R5.5, R5.6.
EOF
)" | sed 's#.*/##')
echo "Created epic #$epic"

create_sub() {
  local title="$1" label="$2" body="$3"
  local num
  num=$(gh issue create --title "$title" --label "$label" --body "$body" | sed 's#.*/##')
  local db_id
  db_id=$(gh api "repos/$REPO/issues/$num" --jq .id)
  gh api --method POST "repos/$REPO/issues/$epic/sub_issues" -F "sub_issue_id=$db_id" >/dev/null
  echo "$num"
}

block_on() {
  local child="$1" blocker="$2"
  local blocker_db_id
  blocker_db_id=$(gh api "repos/$REPO/issues/$blocker" --jq .id)
  gh api --method POST "repos/$REPO/issues/$child/dependencies/blocked_by" -F "issue_id=$blocker_db_id" >/dev/null
}

t1=$(create_sub "Add rovo:mcp server, caller permission gate, and get_decisions_for" "feature" "$(cat <<EOF
## Parent
#$epic

## What to build
A coding agent connected over MCP fetches decisions for a Jira project through \`get_decisions_for\`, running as app identity (\`asApp()\`) while verifying that the caller (\`context.principal\` / \`context.accountId\`) can browse that project.

## Requirements
R5.1, R5.6

## New infrastructure
rovo:mcp module (\`dhook-mcp\`)

## Files
app/manifest.yml, app/src/handlers/jira.js, app/src/handlers/mcp.js, app/src/domain/mcp.js, app/src/index.js, app/test/mcp.test.js

## Proof
\`cd app && npm test && npm run lint\` passes; \`get_decisions_for\` returns active/superseded decisions for a browsable project and denies callers without browse permission

## Acceptance criteria
- [ ] \`rovo:mcp\` and \`get-decisions-for\` action are declared in \`app/manifest.yml\`
- [ ] Caller \`accountId\` is checked for project browse permission via \`asApp()\` before reading decisions (D-2, D-13, ADR-0002)
- [ ] Unreadable, secured, or moved decisions are excluded (D-6)
EOF
)")
echo "Created T-1 #$t1"

t2=$(create_sub "Add check_against_decisions MCP tool" "feature" "$(cat <<EOF
## Parent
#$epic

## What to build
A coding agent checks planned work (summary, description, labels, or components) against active decisions in one Jira project via \`check_against_decisions\`.

## Requirements
R5.2, R5.6

## New infrastructure
none

## Files
app/manifest.yml, app/src/handlers/mcp.js, app/src/domain/mcp.js, app/test/mcp.test.js

## Proof
\`cd app && npm test && npm run lint\` passes; \`check_against_decisions\` returns matching active project decisions for proposed work and denies unauthorized callers

## Acceptance criteria
- [ ] \`check-against-decisions\` action is wired into \`rovo:mcp\` in \`app/manifest.yml\`
- [ ] Caller browse permission on \`projectKey\` is checked via \`asApp()\` (D-2, D-13)
- [ ] Only visible active decisions matching labels, components, or keywords are returned (reusing \`candidates.js\` and \`visible.js\`)
EOF
)")
block_on "$t2" "$t1"
echo "Created T-2 #$t2 (blocked by #$t1)"

t3=$(create_sub "Add record_decision MCP tool" "feature" "$(cat <<EOF
## Parent
#$epic

## What to build
A coding agent records a new active decision on a Jira issue via \`record_decision\`, marked with its MCP source and unable to supersede existing decisions (D-9).

## Requirements
R5.3, R5.6

## New infrastructure
none

## Files
app/manifest.yml, app/src/handlers/mcp.js, app/src/domain/mcp.js, app/src/domain/record.js, app/test/mcp.test.js

## Proof
\`cd app && npm test && npm run lint\` passes; \`record_decision\` stores an active decision on an issue in the project and refuses unauthorized callers or secured issues

## Acceptance criteria
- [ ] \`record-decision\` MCP action is wired into \`rovo:mcp\` in \`app/manifest.yml\`
- [ ] Caller permission to comment on the target issue is verified via \`asApp()\` and secured issues are refused (D-2, D-6, D-13)
- [ ] Stored decision is active, uses an \`mcp:\`-scoped key, and cannot supersede an existing decision (D-9)
EOF
)")
block_on "$t3" "$t1"
echo "Created T-3 #$t3 (blocked by #$t1)"

t4=$(create_sub "Complete Rovo why-answers with superseded link" "feature" "$(cat <<EOF
## Parent
#$epic

## What to build
A Jira user asks the Decision Hook Rovo agent why a decision was made and gets the reason, date, source issue, and what superseded it when replaced.

## Requirements
R4.1

## New infrastructure
none

## Files
app/src/domain/list.js, app/manifest.yml, app/test/list.test.js

## Proof
\`cd app && npm test && npm run lint\` passes; asking Decision Hook in Rovo chat why a decision was made returns its reason, date, source issue, and replacement when superseded

## Acceptance criteria
- [ ] \`listDecisions\` includes \`supersededBy\` (text/key when available) for superseded decisions
- [ ] Rovo agent prompt instructs answering "why" using \`reason\`, \`date\`, \`issue\`, and \`supersededBy\`
- [ ] Unit tests verify \`supersededBy\` is surfaced without leaking hidden decisions
EOF
)")
echo "Created T-4 #$t4"

t5=$(create_sub "Record a decision from Rovo chat" "feature" "$(cat <<EOF
## Parent
#$epic

## What to build
A Jira user asks the Decision Hook Rovo agent in chat to record a decision on an issue, running under \`asUser()\` (D-20).

## Requirements
R4.3

## New infrastructure
none

## Files
app/manifest.yml, app/src/handlers/action.js, app/src/handlers/jira.js, app/src/domain/record.js, app/src/index.js, app/test/record.test.js

## Proof
\`cd app && npm test && npm run lint\` passes; asking Decision Hook in Rovo chat to record a decision stores it on the issue and displays it on the panel

## Acceptance criteria
- [ ] \`record-decision\` Rovo action (\`actionVerb: CREATE\`) is declared in \`app/manifest.yml\` and attached to \`decision-agent\`
- [ ] Handler resolves \`issueKey\` (from input or issue context) using \`jiraAsUser\` (\`asUser()\`, D-20) and checks \`ADD_COMMENTS\` permission
- [ ] Secured/unreadable issues and unauthorized users are refused (D-6, D-21)
EOF
)")
echo "Created T-5 #$t5"

t6=$(create_sub "Write skill.md and Claude Code connection guide" "task" "$(cat <<EOF
## Parent
#$epic

## What to build
Documentation and an agent skill telling coding agents how to connect Claude Code to Decision Hook over MCP and when to call \`get_decisions_for\`, \`check_against_decisions\`, and \`record_decision\`.

## Requirements
R5.4

## New infrastructure
none

## Files
skill.md, docs/claude-code-mcp.md

## Proof
\`skill.md\` and \`docs/claude-code-mcp.md\` match the exact \`rovo:mcp\` tool keys, inputs, and \`https://mcp.atlassian.com/forge/<appId>\` endpoint in \`app/manifest.yml\`

## Acceptance criteria
- [ ] \`skill.md\` documents the 3 MCP tools, their inputs, and workflow rules (including D-9 non-superseding)
- [ ] \`docs/claude-code-mcp.md\` gives step-by-step instructions to connect Claude Code to \`https://mcp.atlassian.com/forge/<appId>\` (D-12) and enable MCP tools in Connected apps
EOF
)")
block_on "$t6" "$t1"
block_on "$t6" "$t2"
block_on "$t6" "$t3"
echo "Created T-6 #$t6 (blocked by #$t1, #$t2, #$t3)"

t7=$(create_sub "Verify four-step MCP flow and fallback on dev site" "task" "$(cat <<EOF
## Parent
#$epic

## What to build
Deploy the M3 app to the dev site and verify the 4-step MCP flow (deploy, enable in Connected apps, connect via OAuth, call all 3 tools), recording the outcome in \`.work/notes.md\` (without turning Rovo off per D-14).

## Requirements
R5.5

## New infrastructure
none

## Files
.work/notes.md

## Proof
All 3 MCP tools are deployed, enabled in Connected apps, and verified end-to-end from Claude Code against the dev site (or fallback decision recorded in \`.work/notes.md\`)

## Acceptance criteria
- [ ] \`forge deploy -e development\` succeeds with \`rovo:mcp\` and Rovo actions
- [ ] All 3 MCP tools (\`get_decisions_for\`, \`check_against_decisions\`, \`record_decision\`) are verified end-to-end on the dev site (or fallback documented per milestone M1/M3)
EOF
)")
block_on "$t7" "$t1"
block_on "$t7" "$t2"
block_on "$t7" "$t3"
block_on "$t7" "$t6"
echo "Created T-7 #$t7 (blocked by #$t1, #$t2, #$t3, #$t6)"
