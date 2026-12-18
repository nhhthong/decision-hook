#!/usr/bin/env bash
set -euo pipefail

REPO="nhhthong/decision-hook"

epic=$(gh issue create \
  --title "M4: Optional layers and UI" \
  --label "epic" \
  --body "$(cat <<'EOF'
Project overview page with loading, empty and error states, seed and delete demo data, optional Forge LLM re-score of conflict candidates, and optional Teamwork Graph context on the issue panel (D-15). Done when: from an empty project, press Seed and walk the demo script with no error. Deadline 2026-12-19 23:00.

Requirements: R3.1, R3.2, R6.1, R7.1, R7.2, R8.1. R9.1 dropped (D-16). R12.12 waits on O-8 (the user owes the payment method).
EOF
)" | sed 's#.*/##')
echo "Created epic #$epic"

# create_sub <title> <label>  (issue body from stdin, "## Parent" is added here)
create_sub() {
  local title="$1" label="$2" body num db_id
  body="$(printf '## Parent\n#%s\n\n' "$epic"; cat)"
  num=$(gh issue create --title "$title" --label "$label" --body "$body" | sed 's#.*/##')
  db_id=$(gh api "repos/$REPO/issues/$num" --jq .id)
  gh api --method POST "repos/$REPO/issues/$epic/sub_issues" -F "sub_issue_id=$db_id" >/dev/null
  echo "$num"
}

block_on() {
  local child="$1" blocker="$2" blocker_db_id
  blocker_db_id=$(gh api "repos/$REPO/issues/$blocker" --jq .id)
  gh api --method POST "repos/$REPO/issues/$child/dependencies/blocked_by" -F "issue_id=$blocker_db_id" >/dev/null
}

t1=$(create_sub "Spike: does a Teamwork Graph query return real data on the dev site" "spike" <<'EOF'
## What to build
Find out, with the existing spike app and no change to `app/`, whether Teamwork Graph returns anything useful for a DESIGN issue, and whether a non-admin user can read it. The answer decides whether the Graph context ticket is built or cancelled (D-15).

## Requirements
R8.1

## New infrastructure
none

## Files
spike/src/graph.js, .work/notes.md

## Proof
On `one-atlas-hlkp`, `api.asUser().requestTeamworkGraph` for a DESIGN issue with a real linked item returns HTTP 200 and at least one non-empty `edges` entry (response pasted into `.work/notes.md`), or a note "no real data found" with the reason; decision logged before 2026-12-19 23:00.

## Acceptance criteria
- [ ] A DESIGN issue gets a real linked item (a pull request from a connected Git host, or another linked work item), or the note says none can be linked
- [ ] The query result, or its absence, is recorded as a `D-n` line: go or no-go for the Graph context ticket
- [ ] The note says whether installing needs an organization admin and whether the query works for a non-admin user
- [ ] No Teamwork Graph scope is added to `app/manifest.yml`
EOF
)
echo "T-1 -> #$t1"

t2=$(create_sub "Project overview page with decisions, open conflicts and supersede history" "feature" <<'EOF'
## What to build
A person opens the Decision Hook page of a Jira project and sees its decisions (newest first), the open conflicts (issue and decision), and the supersede history (a superseded decision shows what replaced it). The page has loading, empty and error states.

## Requirements
R3.1, R3.2

## New infrastructure
`jira:projectPage` module and an index by project on the `conflict` entity

## Files
app/manifest.yml, app/src/frontend/project.jsx, app/src/domain/overview.js, app/src/store/conflicts.js, app/src/resolvers/index.js, app/test/overview.test.js

## Proof
`cd app && npm test && npm run lint` pass; on the dev site the Decision Hook page under project DESIGN shows the three lists, an empty message on a project with nothing, a spinner while loading, and an error with a retry on failure.

## Acceptance criteria
- [ ] Decisions of the project are listed, each with its reason, date and source issue
- [ ] An open conflict is listed; a dismissed one ("Not a conflict", D-19) is not
- [ ] A superseded decision shows what replaced it
- [ ] A decision whose source comment is restricted or whose issue is secured is not listed (D-6, D-20)
- [ ] Empty project shows an empty message; a failing read shows an error with a retry and does not blank the page
- [ ] The page reads Jira as the person (D-20) and reuses the existing list and visibility code
EOF
)
echo "T-2 -> #$t2"

t3=$(create_sub "Seed and delete demo data from the project page" "feature" <<'EOF'
## What to build
Two buttons on the project page. Seed creates demo issues and comments in the project (label `dh-demo`) so that the demo script in spec section 2.4 can run: a decision comment, an issue that goes against a decision, and data for `check_against_decisions`. Delete removes everything labelled `dh-demo` and its stored rows. Both can run any number of times.

## Requirements
R6.1

## New infrastructure
scope `write:jira-work`

## Files
app/manifest.yml, app/src/domain/demo.js, app/src/store/decisions.js, app/src/store/conflicts.js, app/src/store/dismissals.js, app/src/resolvers/index.js, app/src/frontend/project.jsx, app/test/demo.test.js

## Proof
`cd app && npm test` passes the demo tests with a fake Jira; on the dev site, press Seed, the page lists the scripted decisions and at least one open conflict, JQL `labels = dh-demo` returns the demo issues; press Seed again, then Delete: no error, JQL returns 0.

## Acceptance criteria
- [ ] Seed twice gives the same set; Delete then Seed works; Delete on an empty site does nothing
- [ ] Delete never touches an issue without the `dh-demo` label (DESIGN-1, DESIGN-2, DESIGN-8 stay)
- [ ] Seeded decisions are English (D-10) and include a supersede pair and an issue that conflicts with an active decision
- [ ] Decision rows and conflicts are written by the seed itself, because the issue and comment triggers use `ignoreSelf` (checked on dev)
- [ ] Only a person who may create issues and comment in the project can seed
EOF
)
echo "T-3 -> #$t3"

t4=$(create_sub "Optional LLM re-score of conflict candidates, with a switch and rules fallback" "feature" <<'EOF'
## What to build
A switch on the project page (default off). When on, the three rule candidates of an issue check are scored by the Forge LLM; the model may drop a candidate it judges not conflicting and never adds one. Off, or any failure, gives the rules result.

## Requirements
R7.1, R7.2

## New infrastructure
`llm` module (`main-llm`, model `claude`) and package `@forge/llm`

## Files
app/manifest.yml, app/package.json, app/src/domain/rerank.js, app/src/domain/check.js, app/src/handlers/issue.js, app/src/store/settings.js, app/src/resolvers/index.js, app/src/frontend/project.jsx, app/test/rerank.test.js, app/test/check.test.js

## Proof
`cd app && npm test` passes: switch off makes no LLM call and gives today's result; an LLM that throws, times out, returns bad JSON or unknown ids gives exactly the rules result; on the dev site with the switch on and no payment method the panel still shows the rules conflicts and the log shows the LLM failure.

## Acceptance criteria
- [ ] Only the three rule candidates are sent; the viewer never sees model text, only the kept decisions
- [ ] One call per issue check with a hard timeout
- [ ] The switch is per site and default off
- [ ] After the user adds a payment method (O-8) the same edit logs a successful call and the kept order follows the model
- [ ] `@forge/llm` works from the trigger function, not only a resolver (checked on dev)
EOF
)
echo "T-4 -> #$t4"

t5=$(create_sub "Issue panel loading, empty and error states with retry" "feature" <<'EOF'
## What to build
The issue panel shows a spinner while loading, an empty text with how to record a decision, and an error with a Retry button. A failed dismiss, record or supersede shows an inline error and does not blank the panel. The state components are shared with the project page.

## Requirements
R3.2

## New infrastructure
none

## Files
app/src/frontend/index.jsx, app/src/frontend/states.jsx, app/src/frontend/project.jsx

## Proof
`cd app && npm run lint && npm test` pass; on the dev site an issue with nothing recorded shows an empty text that says how to record one, a spinner shows while `list` is pending, and with `list` failing the panel shows an error with a Retry that recovers.

## Acceptance criteria
- [ ] Loading, empty and error states each show on the panel
- [ ] A failed action shows an inline error and keeps the panel
- [ ] The shared states component is used by both the panel and the project page
EOF
)
echo "T-5 -> #$t5"

t6=$(create_sub "Teamwork Graph context on the issue panel" "feature" <<'EOF'
## What to build
The issue panel shows related items from Teamwork Graph when there are any. Built only when the spike records "go"; if it records "no", cancel this ticket with `/dev:plan-ticket-change` so that no graph scope reaches `app/manifest.yml` (D-15).

## Requirements
R8.1

## New infrastructure
scopes `read:graph:issue:jira` and `read:graph:pull-request:external`

## Files
app/manifest.yml, app/src/handlers/graph.js, app/src/resolvers/index.js, app/src/frontend/index.jsx, app/test/graph.test.js

## Proof
`cd app && npm test` passes: a graph answer becomes a panel section, an empty answer hides it, an error hides it and the decisions and conflicts still render; on the dev site the item found in the spike shows on that issue's panel.

## Acceptance criteria
- [ ] The Graph call runs as the user and loads apart from the decisions, so a failure never hides them
- [ ] An empty or failed answer shows nothing, not an error
- [ ] Scopes are added and granted with `forge install --upgrade --confirm-scopes` before 2026-12-20
- [ ] Issue panel only (D-15)
EOF
)
echo "T-6 -> #$t6"

t7=$(create_sub "Walk the demo script from an empty project on development" "task" <<'EOF'
## What to build
One run of the spec section 2.4 demo script steps 2 to 5 on the dev site with everything deployed together. Defects go back to the ticket that owns them. The D-15 outcome (Graph kept or its scopes removed) is recorded before 2026-12-20.

## Requirements
R3.1, R3.2, R6.1, R7.1, R8.1

## New infrastructure
none

## Files
.work/notes.md

## Proof
On a project with no `dh-demo` data: Seed, open the project page, open a demo issue and see its conflict, flip the LLM switch both ways, Delete, Seed again: zero errors and no blank screen, run log in `.work/notes.md`.

## Acceptance criteria
- [ ] The walk completes with no error and no blank screen
- [ ] The D-15 outcome is in `.work/notes.md`; with the Graph ticket cancelled the Graph step is skipped
- [ ] Defects are reported against the owning ticket, not fixed here
EOF
)
echo "T-7 -> #$t7"

# Blocking edges
block_on "$t3" "$t2"
block_on "$t4" "$t2"
block_on "$t5" "$t2"
block_on "$t6" "$t1"
block_on "$t7" "$t3"
block_on "$t7" "$t4"
block_on "$t7" "$t5"
block_on "$t7" "$t6"
echo done
