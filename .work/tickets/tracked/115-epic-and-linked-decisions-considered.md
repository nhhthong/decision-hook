# 115: Decisions of the parent epic and linked issues are always considered

**Type:** feature
**Parent:** decision-flow-v2
**Requirements:** R2.1
**Blocked by:** #109
**Status:** done
**Tracker:** https://github.com/nhhthong/decision-hook/issues/115
**New infrastructure:** none
**Files:** app/src/domain/check.js, app/src/domain/candidates.js, app/src/handlers/jira.js, app/test/check.test.js, app/test/candidates.test.js, app/scripts/score-seed.js
**Proof:** on dev a child ticket "Add Mongo cache layer" gets a warning from the "not MongoDB" decision of its epic or linked issue
**Step:** close
**Base:** bc98b38
**Baseline:** green: 203 pass

**What to build:** A decision on the parent epic or on a directly linked issue is always a candidate for the ticket, even when the two share no word.

- [x] Decisions on the parent epic and on directly linked issues (one level) join the candidates
- [x] Linked issues the viewer cannot see are left out
- [x] The candidate cap of 20 still holds

## Test plan (added by /dev:implement-ticket)

Tier full. `cd app && npm test` (candidates.test.js, check.test.js), `npm run lint`, `node scripts/score-seed.js`. On dev: DESIGN has no Epic type, so a ticket linked to DESIGN-93 is compared with an unlinked twin.

## Result

Goal: the epic and linked issues speak for their tickets.
Changed: `getIssueText` also reads `parent` and `issuelinks`; `relatedIds` in `check.js` (in the input hash too); `findCandidates` puts decisions of related issues first and still caps at 20; `score-seed.js` counts the parent relation.
Proof: `cd app && npm test` 219 pass, lint clean; score-seed conflicts recall 0.40 to 0.60, precision 0.25 to 0.33. Dev (app 4.14.0): DESIGN-109 linked to DESIGN-93 shows "Store everything in PostgreSQL, not MongoDB" after the link and an edit; its unlinked twin DESIGN-110 shows nothing. A seed from an empty project also warns DESIGN-137 through its link. VERIFIED for links. The parent epic was walked later on project EO (N-71): EO-43, a child of the epic EO-31, shows the epic decision.
Known limit: creating a link does not trigger a check by itself; the next edit does. Decision: D-63.
