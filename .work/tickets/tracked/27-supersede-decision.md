# 27: Supersede an active decision

**Type:** feature
**Parent:** core-m2
**Requirements:** R1.3
**Blocked by:** 22 (done), 26 (done)
**Status:** done
**New infrastructure:** none
**Files:** app/manifest.yml, app/src/domain/capture.js, app/src/domain/record.js, app/src/domain/supersede.js, app/src/resolvers/index.js, app/src/frontend/index.jsx, app/test/supersede.test.js
**Proof:** The old decision shows superseded and its warnings are gone
**Step:** close
**Tracker:** https://github.com/nhhthong/decision-hook/issues/27
**Base:** 1d4df88
**Baseline:** green (`node --test`, 57 pass; `npm run lint` clean)

**What to build:** A person replaces a decision with a newer one; the old one stays in history.

- [x] Only a person supersedes (D-9)
- [x] The old decision links to the new one
- [x] A superseded decision raises no warning

## Test plan (added by /dev:implement-ticket)
Tier: full (mutates active decisions, checks permissions and security, affects conflict warnings)
Seams:
- supersedeDecision({issueId, projectId, accountId, oldDecisionId, text, reason}, {jira, user, decisions}): updates old decision to superseded with supersededBy and creates new active decision.
- panelData + findCandidates: superseded decision is excluded from conflicts and candidate matching.
- the running app on the dev site: Supersede button, form, panel display.

| What | Kind | Proof | Expected value comes from |
|---|---|---|---|
| replaces an active decision: old becomes superseded with supersededBy, new is active | unit | supersede.test.js | ticket, D-9 |
| refuses: no person, missing/non-active/other-project old decision, or same text | security | supersede.test.js | ticket, D-3, trust boundary |
| refuses a person who may not comment or a secured/unreadable issue | security | supersede.test.js | D-6, D-21 |
| a superseded decision raises no warning in panelData and findCandidates | unit | supersede.test.js | ticket AC 3 |
| the old decision shows superseded and its warnings are gone | smoke | dev site | ticket Proof line |

## Result

Goal: Allow a person in the issue panel to supersede an active decision with a newer one while preserving history and clearing warnings.
Changed:
- Added `supersededBy` attribute to the `decision` entity in `app/manifest.yml`.
- Extracted `prepareDecision` in `app/src/domain/record.js` so validation, `D-21`/`D-6` checks, and entity construction are shared without duplicating logic.
- Added `supersedeDecision` in `app/src/domain/supersede.js`: verifies `oldDecisionId`, `projectId`, `status === 'active'`, distinct text, `D-21` (`user.canComment`), and `D-6` (`!security`), derives `keySeed` from `${oldDecisionId}:${text}` (preserving history when reverting to earlier text), marks old `superseded` with `supersededBy`, and writes the new `active` decision with rollback if the second write fails.
- Preserved `existing?.supersededBy` on comment edits in `app/src/domain/capture.js`.
- Added `supersede` resolver in `app/src/resolvers/index.js`.
- Extracted shared `DecisionForm` in `app/src/frontend/index.jsx`, added **Supersede** button & inline form on active decisions, displayed `Superseded by:` link on superseded decisions, and removed superseded decision conflicts from UI state.
- Added 6 tests in `app/test/supersede.test.js` covering replacement, validation/security, warning exclusion in `panelData`/`findCandidates`, reverting to earlier text, and rollback on write failure.

Proof:
- `cd app && npm test`: `tests 63`, `pass 63`, `fail 0`
- `cd app && npm run lint`: exit 0 (clean)
- `forge lint` & `forge deploy -e development`: Deployed `2.14.0` to `development` (with Node `v24.24.0`, `@forge/cli` `16.2.0`).
- Dev site (`https://one-atlas-hlkp.atlassian.net/jira/browse/DESIGN-8`): Clicked **Supersede** on `Use Redis for rate limiting`, submitted `Use Valkey for rate limiting` + reason `Open-source Redis fork`, verified old decision shows `superseded` + `Superseded by: Use Valkey for rate limiting`, new decision shows `active`, and both persist after page reload.
- Verdict: VERIFIED.

Decisions: `D-9`, `D-6`, `D-21` (applied).
Review (`dev:review-code #27`): Fixed re-superseding back to earlier text, added rollback when second write fails, preserved `supersededBy` on comment edit in `capture.js`, and added client-side same-text check in `DecisionForm`. Impact: Door one-way (`supersededBy` added to `app/manifest.yml`).
Applied: `dev:test-tdd`, `dev:review-code`, `dev:review-impact`.
