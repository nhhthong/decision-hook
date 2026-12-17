# 24: Show a possible conflict on an issue that goes against an active decision

**Type:** feature
**Parent:** core-m2
**Requirements:** R2.1, R2.2, R2.4
**Blocked by:** 22 (done)
**Status:** in-review
**New infrastructure:** issue created and updated triggers, conflict entity, project index on decision
**Files:** app/
**Proof:** `node --test` in app/ exits 0; a contrary issue on the dev site shows "Possible conflict" on its panel
**Step:** deliver
**Tracker:** https://github.com/nhhthong/decision-hook/issues/24
**Base:** 73fe8ce
**Baseline:** green (`node --test`, 19 pass)

**What to build:** A person creates or edits an issue that looks contrary to a decision and sees a warning with that decision.

- [x] Issues are checked on create and on summary, description, label or component changes (D-7)
- [x] A candidate shares a component, a label, or at least two English keywords (ADR 0001, D-10)
- [x] The panel shows at most three, each with decision, reason, decider and source issue
- [x] Events caused by the app are ignored
- [x] Recorded whether the panel appears on a fresh issue without a person adding it

## Test plan (added by /dev:implement-ticket)
Tier: full (a new stored record that is rewritten and deleted by events, and decision text shown outside its own issue)
Seams:
- findCandidates(issue, decisions): which decisions warn on an issue. Misses how Jira builds the fields.
- checkIssue(event, {jira, decisions, conflicts}): which conflict rows exist after an event. Misses Forge's real event and storage.
- panelData(issueId, {decisions, conflicts}): what the panel receives.
- the running app on the dev site.
Baseline: `node --test`, 19 pass

| What | Kind | Proof | Expected value comes from |
|---|---|---|---|
| component, label or two keywords make a candidate; one keyword does not; at most three; not the issue's own decision; only active | unit | match.test.js | ADR 0001, D-7, D-10 |
| create and the four field changes are checked, other changes and self events are not | unit | check.test.js | D-7, R2.4 |
| the same event twice keeps one row; a row that no longer matches is removed; a dismissed pair is never reopened | idempotency | check.test.js | D-7, D-8 |
| secured or unreadable issue stores nothing | security | check.test.js | D-6 |
| panel lists only open conflicts whose decision is active | unit | panel.test.js | F2, GLOSSARY Supersede |
| real issue shows "Possible conflict" | smoke | dev site | ticket Proof line |

Not applicable:
- integration: Forge custom entities have no local store; the dev site run covers it.
- performance: the spec gives no number.

## Result

**Goal:** an issue that looks contrary to a decision shows that decision as a possible conflict.

**Changed:** triggers on issue create and update, entity `conflict`, index `by-project` on `decision`, `findCandidates`, `checkIssue`, `panelData`, warning section on the panel.

**Proof:** `node --test` in `app/`: 38 pass, 0 fail. `npm run lint`: no output. `forge deploy -e development`: Deployed. Dev site: DESIGN-8 (created for this) shows "Possible conflict" against a decision captured before this deploy; a summary that no longer matches removes it; restoring the summary brings it back.
**Verdict:** VERIFIED for create, update, removal and display on the dev site. A redelivery after a failure was seen working there (`INDEX_IN_CREATION_STATE`, succeeded on a later try).
**Not verified on the dev site:** label and component matches, a secured or moved source issue, a move of the checked issue (unit tests only).

**Fresh issue:** the panel does not appear until a person adds it with the Apps button.

**Review:** Standards, Spec, Impact, Adversary (inputs on opus, timing on sonnet).
Fixed: decisions shown after their source issue was secured or moved; conflicts kept after a move; more than three shown; an older run removing a newer warning; links, mentions, contractions and filler words matching; `retries`, `policies`, `caching` not matching; `match.js` name against the glossary (now `candidates.js`).
Stays: get-then-write is not atomic (`shortcut:` in `check.js`); two-letter words are not keywords; the panel fails as a whole if the conflict query fails; a comment restricted after capture (#29) now also reaches other issues' panels.

**ASK:**
- ASK: is a move to another project checked, although D-7 lists four fields -> yes, D-3 needs it.
- ASK: how is a source issue that was secured later treated -> hidden at read time (D-6).
- OPEN: keep `jira:issuePanel`, or move to `jira:issueContext` so the warning shows without adding the panel (the user decides).

**Applied:** dev:test-plan, dev:test-tdd, dev:review-code (dev:review-impact inside it).
