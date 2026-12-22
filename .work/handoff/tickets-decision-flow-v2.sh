#!/usr/bin/env bash
# Creates the decision-flow-v2 epic and its 12 tickets on GitHub, with sub-issue and blocked-by edges.
set -euo pipefail
cd "$(dirname "$0")/../.."
R=nhhthong/decision-hook
D=.work/plans/decision-flow-v2/drafts
num() { sed 's#.*/##'; }
dbid() { gh api "repos/$R/issues/$1" --jq .id; }
field() { grep -m1 "^\*\*$2:\*\*" "$1" | sed "s/^\*\*$2:\*\* *//"; }

epic=$(gh issue create --label epic --title "decision-flow-v2: capture with review, LLM conflict checks, Retire (D-49, D-50)" --body "$(cat <<'B'
New decision capture and conflict flow chosen on 2026-12-22 (D-49, D-50 in .work/notes.md). Prototype: branch prototype/decision-flow.

Requirements: R1.1, R1.2, R1.3, R2.1, R2.2, R2.3, R3.1, R5.3, R6.1, R7.1. Work is deployed to dev only; production stays frozen (D-48).
B
)" | num)
echo "epic #$epic"

declare -A N
for f in "$D"/*.md; do
  id=$(basename "$f" | cut -d- -f2,3)            # T-n
  title=$(head -1 "$f" | sed 's/^# T-[0-9]*: //')
  type=$(field "$f" Type)
  body=$(cat <<B
## Parent
#$epic

## What to build
$(sed -n 's/^\*\*What to build:\*\* //p' "$f")

## Requirements
$(field "$f" Requirements)

## New infrastructure
$(field "$f" 'New infrastructure')

## Files
$(field "$f" Files)

## Proof
$(field "$f" Proof)

## Acceptance criteria
$(grep '^- \[ \]' "$f")
B
)
  n=$(gh issue create --label "$type" --title "$title" --body "$body" | num)
  N[$id]=$n
  gh api --method POST "repos/$R/issues/$epic/sub_issues" -F sub_issue_id="$(dbid "$n")" >/dev/null
  for b in $(field "$f" 'Blocked by' | grep -o 'T-[0-9]*' || true); do
    gh api --method POST "repos/$R/issues/$n/dependencies/blocked_by" -F issue_id="$(dbid "${N[$b]}")" >/dev/null
  done
  sed -i "s/^\*\*Type:\*\*/**Tracker:** #$n\n**Type:**/" "$f"
  echo "$id -> #$n"
done
