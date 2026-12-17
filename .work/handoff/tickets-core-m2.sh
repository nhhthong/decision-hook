#!/usr/bin/env bash
# Publishes epic core-m2 and its tickets to GitHub. Set epic/t1..t6 to skip issues that exist.
set -euo pipefail
R=$(gh repo view --json nameWithOwner -q .nameWithOwner)
dbid() { gh api "repos/$R/issues/$1" --jq .id; }
if [ -z "${epic:-}" ]; then
  epic=$(gh issue create --label epic --title 'M2: Core working' --body 'A team records a decision from Jira, and an issue that goes against it shows a warning on its issue panel (milestone M2). Requirements: R11.1, R1.1-R1.3, R2.1-R2.4, R4.4.' | sed 's#.*/##')
fi
echo "epic #$epic"
body_t1() {
  printf '## Parent\n\n#%s\n\n' "$epic"
  cat <<'EOF'
## What to build

A person comments `Decision: ...` on an issue and sees the recorded decision on that issue.

## Requirements

R11.1, R1.1, R1.3

## New infrastructure

Forge app decision-hook in app/, custom entity, comment trigger, node test runner

## Files

app/, .gitignore

## Proof

`node --test` in app/ exits 0; a `Decision:` comment on a dev-site issue shows on its issue panel

## Acceptance criteria

- [ ] The app is registered, deployed to development and installed on the dev site
- [ ] The first line after `Decision:` is the decision, the rest is the reason (D-4)
- [ ] The panel lists decision, reason, decider, date, source issue, labels, components and status active
- [ ] Editing the comment updates the same decision; deleting it, or removing the prefix, keeps it (D-5)
- [ ] Nothing is stored from a restricted comment or an issue with a security level (D-6)
- [ ] A decision belongs to one project (D-3)
EOF
}
if [ -z "${t1:-}" ]; then
  t1=$(body_t1 | gh issue create --label feature --title 'Capture a decision from a Decision: comment and list it on the issue panel' --body-file - | sed 's#.*/##')
  gh api --method POST "repos/$R/issues/$epic/sub_issues" -F sub_issue_id="$(dbid $t1)" >/dev/null
fi
echo "T-1 #$t1"
body_t2() {
  printf '## Parent\n\n#%s\n\n' "$epic"
  cat <<'EOF'
## What to build

A person asks the agent about decisions and gets the recorded ones. Deployed early so that a safety screening problem shows early.

## Requirements

R4.4

## New infrastructure

rovo:agent and action modules

## Files

app/

## Proof

In Rovo Chat on the dev site the agent returns the decision recorded by T-1

## Acceptance criteria

- [ ] The agent and one read-only action are deployed to development
- [ ] The action returns only decisions of a project the caller can browse
- [ ] A blocked screening does not stop the other tickets
EOF
}
if [ -z "${t2:-}" ]; then
  t2=$(body_t2 | gh issue create --label feature --title 'Rovo agent with one read-only action that lists related decisions' --body-file - | sed 's#.*/##')
  gh api --method POST "repos/$R/issues/$epic/sub_issues" -F sub_issue_id="$(dbid $t2)" >/dev/null
  gh api --method POST "repos/$R/issues/$t2/dependencies/blocked_by" -F issue_id="$(dbid $t1)" >/dev/null
fi
echo "T-2 #$t2"
body_t3() {
  printf '## Parent\n\n#%s\n\n' "$epic"
  cat <<'EOF'
## What to build

A person creates or edits an issue that looks contrary to a decision and sees a warning with that decision.

## Requirements

R2.1, R2.2, R2.4

## New infrastructure

issue created and updated triggers, conflict entity

## Files

app/

## Proof

`node --test` in app/ exits 0; a contrary issue on the dev site shows "Possible conflict" on its panel

## Acceptance criteria

- [ ] Issues are checked on create and on summary, description, label or component changes (D-7)
- [ ] A candidate shares a component, a label, or at least two English keywords (ADR 0001, D-10)
- [ ] The panel shows at most three, each with decision, reason, decider and source issue
- [ ] Events caused by the app are ignored
- [ ] Recorded whether the panel appears on a fresh issue without a person adding it
EOF
}
if [ -z "${t3:-}" ]; then
  t3=$(body_t3 | gh issue create --label feature --title 'Show a possible conflict on an issue that goes against an active decision' --body-file - | sed 's#.*/##')
  gh api --method POST "repos/$R/issues/$epic/sub_issues" -F sub_issue_id="$(dbid $t3)" >/dev/null
  gh api --method POST "repos/$R/issues/$t3/dependencies/blocked_by" -F issue_id="$(dbid $t1)" >/dev/null
fi
echo "T-3 #$t3"
body_t4() {
  printf '## Parent\n\n#%s\n\n' "$epic"
  cat <<'EOF'
## What to build

A person says a decision and an issue do not conflict, and is not warned about that pair again.

## Requirements

R2.3

## New infrastructure

dismissal entity

## Files

app/

## Proof

After "Not a conflict" the warning stays hidden when the issue is edited again

## Acceptance criteria

- [ ] The pair stays hidden permanently (D-8)
- [ ] Other decisions on the same issue still warn
- [ ] Who dismissed and when are stored
EOF
}
if [ -z "${t4:-}" ]; then
  t4=$(body_t4 | gh issue create --label feature --title 'Dismiss a warning with "Not a conflict"' --body-file - | sed 's#.*/##')
  gh api --method POST "repos/$R/issues/$epic/sub_issues" -F sub_issue_id="$(dbid $t4)" >/dev/null
  gh api --method POST "repos/$R/issues/$t4/dependencies/blocked_by" -F issue_id="$(dbid $t3)" >/dev/null
fi
echo "T-4 #$t4"
body_t5() {
  printf '## Parent\n\n#%s\n\n' "$epic"
  cat <<'EOF'
## What to build

A person records a decision without writing a comment.

## Requirements

R1.2

## New infrastructure

none

## Files

app/

## Proof

A decision saved through the form shows on the panel

## Acceptance criteria

- [ ] The form takes a decision (required) and a reason
- [ ] The decider is the current user and the issue comes from the app context, not the form
- [ ] An issue with a security level is refused (D-6)
EOF
}
if [ -z "${t5:-}" ]; then
  t5=$(body_t5 | gh issue create --label feature --title 'Record a decision from a button on the issue panel' --body-file - | sed 's#.*/##')
  gh api --method POST "repos/$R/issues/$epic/sub_issues" -F sub_issue_id="$(dbid $t5)" >/dev/null
  gh api --method POST "repos/$R/issues/$t5/dependencies/blocked_by" -F issue_id="$(dbid $t1)" >/dev/null
fi
echo "T-5 #$t5"
body_t6() {
  printf '## Parent\n\n#%s\n\n' "$epic"
  cat <<'EOF'
## What to build

A person replaces a decision with a newer one; the old one stays in history.

## Requirements

R1.3

## New infrastructure

none

## Files

app/

## Proof

The old decision shows superseded and its warnings are gone

## Acceptance criteria

- [ ] Only a person supersedes (D-9)
- [ ] The old decision links to the new one
- [ ] A superseded decision raises no warning
EOF
}
if [ -z "${t6:-}" ]; then
  t6=$(body_t6 | gh issue create --label feature --title 'Supersede an active decision' --body-file - | sed 's#.*/##')
  gh api --method POST "repos/$R/issues/$epic/sub_issues" -F sub_issue_id="$(dbid $t6)" >/dev/null
  gh api --method POST "repos/$R/issues/$t6/dependencies/blocked_by" -F issue_id="$(dbid $t3)" >/dev/null
  gh api --method POST "repos/$R/issues/$t6/dependencies/blocked_by" -F issue_id="$(dbid $t5)" >/dev/null
fi
echo "T-6 #$t6"
