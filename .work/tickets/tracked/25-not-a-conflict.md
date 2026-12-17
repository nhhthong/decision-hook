# 25: Dismiss a warning with "Not a conflict"

**Type:** feature
**Parent:** core-m2
**Requirements:** R2.3
**Blocked by:** 24 (done)
**Status:** in-review
**New infrastructure:** dismissal entity
**Files:** app/
**Proof:** After "Not a conflict" the warning stays hidden when the issue is edited again
**Step:** deliver
**Tracker:** https://github.com/nhhthong/decision-hook/issues/25
**Base:** 812bd8a
**Baseline:** green (`node --test`, 38 pass)

**What to build:** A person says a decision and an issue do not conflict, and is not warned about that pair again.

- [x] The pair stays hidden permanently (D-8)
- [x] Other decisions on the same issue still warn
- [x] Who dismissed and when are stored

## Test plan (added by /dev:implement-ticket)
Tier: full (a person writes a permanent record from the panel; a bug hides a warning for everyone)
Seams:
- dismissConflict({issueId, projectId, decisionId, accountId}, {decisions, conflicts, dismissals}): what is stored.
- dismissalStore.add: the first record is kept.
- checkIssue and panelData with a stored dismissal.
- the running app on the dev site: button, edit, warning stays away.
Baseline: `node --test`, 38 pass

| What | Kind | Proof | Expected value comes from |
|---|---|---|---|
| dismissing stores the pair, who and when, and removes the warning; other warnings stay | unit | dismiss.test.js | D-8, ticket criteria |
| nothing is stored without a person, or for a decision outside this project (changed in review, D-19) | security | dismiss.test.js | D-3, D-19 |
| a click on a conflict the issue has just stopped having is still kept | unit | dismiss.test.js | D-8 |
| a second click keeps the first who and when | idempotency | dismissals.test.js | D-8 |
| a dismissed pair is not reopened by a later check, nor shown even when a row is back | unit | check.test.js, panel.test.js | D-8 |
| the button works and an edit does not bring the warning back | smoke | dev site | ticket Proof line |

Not applicable:
- integration: Forge custom entities have no local store; the dev site run covers it.

## Result
Goal: a person marks a decision and an issue as not conflicting, and that pair is never shown again.
Changed: new `dismissal` entity and `dismiss` resolver, "Not a conflict" button; conflict `status` is no longer used.

Proof:
- `node --test`: 43 pass, 0 fail; `npm run lint` clean.
- Dev site, DESIGN-8: two possible conflicts; "Not a conflict" on the PostgreSQL one removes it; after the summary is edited again and the page reloaded it stays hidden and the Friday one is still shown.
- `forge logs -e development --since 15m`: no error, warning or failure line.
Verdict: VERIFIED.

Review (dev:review-code, five axes):
- Fixed: a click from a stale panel was lost; a second click overwrote who and when; the dismissed conflict could come back in the reply while the index lagged; two quick clicks could show each other's conflict again; a click with no account or no payload was stored or threw.
- Kept: anyone who can view the issue can dismiss, also with a crafted call for a decision not shown on it (D-19). No list and no undo.
- Kept: a code rollback after this version would treat new conflict rows as dismissed. Fix forward.
- Not run live: the refused second write (FAIL_IF_EXISTS), only the first write.

ASK: keep a click on a conflict the issue no longer has? -> yes, for any decision of the project (D-19).
ASK: who may click "Not a conflict"? -> anyone who can view the issue; who and when are stored.
Applied: dev:test-plan, dev:test-tdd, dev:review-code, dev:review-impact, dev:review-pr.
