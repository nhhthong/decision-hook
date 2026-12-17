# 26: Record a decision from a button on the issue panel

**Type:** feature
**Parent:** core-m2
**Requirements:** R1.2
**Blocked by:** 22 (done)
**Status:** in-progress
**New infrastructure:** none
**Files:** app/
**Proof:** A decision saved through the form shows on the panel
**Step:** build
**Tracker:** https://github.com/nhhthong/decision-hook/issues/26
**Base:** 85f24f6
**Baseline:** green (`node --test`, 52 pass)

**What to build:** A person records a decision without writing a comment.

- [ ] The form takes a decision (required) and a reason
- [ ] The decider is the current user and the issue comes from the app context, not the form
- [ ] An issue with a security level is refused (D-6)

## Test plan (added by /dev:implement-ticket)
Tier: full (a write from user input that other people read and are warned by)
Seams:
- recordDecision({issueId, accountId, text, reason}, {jira, user, store}): what is stored or refused.
- the running app on the dev site: button, form, panel.

| What | Kind | Proof | Expected value comes from |
|---|---|---|---|
| stores the decision with the current person, the issue's fields and status active | unit | record.test.js | ticket, D-3 |
| refuses: no person, blank, not a string, too long | security | record.test.js | ticket, trust boundary |
| refuses a person who may not comment on the issue (D-21) | security | record.test.js | parity with the comment path |
| refuses a secured or unreadable issue | security | record.test.js | D-6 |
| the same words saved twice stay one decision | idempotency | record.test.js | F1, a double click |
| the form saves and the panel shows the decision | smoke | dev site | ticket Proof line |

Not applicable:
- integration: Forge custom entities have no local store; the dev site run covers it.

## Result

Stopped by the user on 2026-12-17 before review and delivery.
State: the code is written on the local branch `feature/E2_26_record-button` and not committed:
`app/src/domain/record.js`, `app/src/domain/issue-fields.js`, `app/test/record.test.js`, and edits to `capture.js`,
`jira.js`, `resolvers/index.js`, `frontend/index.jsx` and `README.md`. `node --test` 57 pass, lint clean.
Not deployed, not tried on the dev site, not reviewed. No acceptance criterion is proven on the running app.
Next: deploy to development, try the form, `/dev:review-code`, deliver.
Verdict: NOT VERIFIED.
