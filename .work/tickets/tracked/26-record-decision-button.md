# 26: Record a decision from a button on the issue panel

**Type:** feature
**Parent:** core-m2
**Requirements:** R1.2
**Blocked by:** 22 (done)
**Status:** done
**New infrastructure:** none
**Files:** app/src/domain/record.js, app/src/handlers/jira.js, app/src/resolvers/index.js, app/src/frontend/index.jsx, app/test/record.test.js
**Proof:** A decision saved through the form shows on the panel
**Step:** close
**Tracker:** https://github.com/nhhthong/decision-hook/issues/26
**Base:** a7beec2
**Baseline:** green (`node --test`, 52 pass; `npm run lint` clean)

**What to build:** A person records a decision without writing a comment.

- [x] The form takes a decision (required) and a reason
- [x] The decider is the current user and the issue comes from the app context, not the form
- [x] An issue with a security level is refused (D-6)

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

Goal: Allow a person to record a decision from a button and form on the Jira issue panel without writing a comment.
Changed:
- Added `recordDecision` in `app/src/domain/record.js` with `D-21` (`user.canComment`), `D-6` (`!issue || issue.fields.security`), input validation (`MAX_TEXT=500`, `MAX_REASON=2000`), and deterministic `form:${issueId}:${hash}` idempotency key.
- Added `canComment` to `app/src/handlers/jira.js` using `/rest/api/3/mypermissions?issueId=...&permissions=ADD_COMMENTS`.
- Defined `record` resolver in `app/src/resolvers/index.js` reading `issueId` and `accountId` from `context` and checking permissions via `jiraAsUser`.
- Added `RecordForm` ("Record decision" button, required Decision field, optional Reason field, length & error feedback) in `app/src/frontend/index.jsx`.
- Added 5 unit/security/idempotency tests in `app/test/record.test.js`.

Proof:
- `cd app && npm test`: `tests 57`, `pass 57`, `fail 0`
- `cd app && npm run lint`: exit 0 (clean)
- `forge lint` & `forge deploy -e development`: Deployed `2.14.0` to `development` (with Node `v24.24.0`, `@forge/cli` `16.2.0`).
- Dev site (`https://one-atlas-hlkp.atlassian.net/jira/browse/DESIGN-8`): Clicked **Record decision**, saved `Use Redis for rate limiting` + reason `Sub-millisecond atomic counters`, verified `active` decision renders and persists after page reload.
- Verdict: VERIFIED.

Decisions: `D-21` (applied).
Review (`dev:review-code #26`): Standards (2 warnings: fixed client-side length feedback, kept `capture.js` untouched per Surgical Changes; 1 nit: added blank-reason test assertion), Spec (1 nit fixed), Impact (Safe because `form:` key is disjoint from comment IDs and matches `decision` entity schema; Door: two-way; Risks: None), Adversary (no breakage found).
Applied: `dev:test-tdd`, `dev:review-code`, `dev:review-impact`.
