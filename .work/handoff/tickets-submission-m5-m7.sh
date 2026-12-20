#!/usr/bin/env bash
set -euo pipefail

REPO="nhhthong/decision-hook"
DRAFTS=".work/plans/submission-m5-m7/drafts"

epic=$(gh issue create \
  --title "M5-M7: Production, packaging and submission" \
  --label "epic" \
  --body "$(cat <<'EOF'
Deploy the final version to production, create the one Sharing install link and test it on a second site, write the English README, the Devpost texts and the video script, then submit and freeze production. Done when: the Devpost entry is submitted before 20:00 on 22/12/2026 (VN), and the install link and video open in a signed-out browser.

Requirements: R12.1, R12.2, R12.3, R12.4, R12.5, R12.6, R12.7, R12.8, R12.9, R12.10. R12.4 depends on the O-6 check (T-1). O-3 (second-site install test, R10.8) stays with the user.
EOF
)" | sed 's#.*/##')
echo "Created epic #$epic"

body_from() { # draft file -> issue body sections
  local f="$1"
  printf '## Parent\n#%s\n\n' "$epic"
  printf '## What to build\n%s\n\n' "$(grep -m1 '^\*\*What to build:\*\*' "$f" | sed 's/^\*\*What to build:\*\* *//')"
  printf '## Requirements\n%s\n\n' "$(grep -m1 '^\*\*Requirements:\*\*' "$f" | sed 's/^\*\*Requirements:\*\* *//')"
  printf '## New infrastructure\n%s\n\n' "$(grep -m1 '^\*\*New infrastructure:\*\*' "$f" | sed 's/^\*\*New infrastructure:\*\* *//')"
  printf '## Files\n%s\n\n' "$(grep -m1 '^\*\*Files:\*\*' "$f" | sed 's/^\*\*Files:\*\* *//')"
  printf '## Proof\n%s\n\n' "$(grep -m1 '^\*\*Proof:\*\*' "$f" | sed 's/^\*\*Proof:\*\* *//')"
  printf '## Acceptance criteria\n%s\n' "$(grep '^- \[ \]' "$f")"
}

# create_sub <draft file> <label>
create_sub() {
  local f="$DRAFTS/$1" label="$2" title num db_id
  title=$(head -1 "$f" | sed 's/^# T-[0-9]*: //')
  num=$(gh issue create --title "$title" --label "$label" --body "$(body_from "$f")" | sed 's#.*/##')
  db_id=$(gh api "repos/$REPO/issues/$num" --jq .id)
  gh api --method POST "repos/$REPO/issues/$epic/sub_issues" -F "sub_issue_id=$db_id" >/dev/null
  echo "$num"
}

block_on() {
  local child="$1" blocker="$2" blocker_db_id
  blocker_db_id=$(gh api "repos/$REPO/issues/$blocker" --jq .id)
  gh api --method POST "repos/$REPO/issues/$child/dependencies/blocked_by" -F "issue_id=$blocker_db_id" >/dev/null
}

t1=$(create_sub T-1-mcp-rovo-off.md spike)
t2=$(create_sub T-2-production-deploy.md task)
t3=$(create_sub T-3-sharing-link-second-site.md task)
t4=$(create_sub T-4-english-readme.md task)
t5=$(create_sub T-5-devpost-text.md task)
t6=$(create_sub T-6-video-script.md task)
t7=$(create_sub T-7-submit.md task)

block_on "$t2" 55
block_on "$t3" "$t2"
block_on "$t4" "$t1"; block_on "$t4" "$t3"
block_on "$t5" "$t2"
block_on "$t6" 55;   block_on "$t6" "$t3"
block_on "$t7" "$t3"; block_on "$t7" "$t4"; block_on "$t7" "$t5"; block_on "$t7" "$t6"

echo "EPIC=$epic T1=$t1 T2=$t2 T3=$t3 T4=$t4 T5=$t5 T6=$t6 T7=$t7"
