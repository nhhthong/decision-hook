# 22: Capture a decision from a Decision: comment and list it on the issue panel

**Type:** feature
**Parent:** core-m2
**Requirements:** R11.1, R1.1, R1.3
**Blocked by:** None (can start immediately)
**Status:** in-review
**New infrastructure:** Forge app decision-hook in app/, custom entity, comment trigger, node test runner
**Files:** app/, .gitignore
**Proof:** `node --test` in app/ exits 0; a `Decision:` comment on a dev-site issue shows on its issue panel
**Step:** deliver
**Tracker:** https://github.com/nhhthong/decision-hook/issues/22
**Base:** bfb3aa0
**Baseline:** none: no code at Base

**What to build:** A person comments `Decision: ...` on an issue and sees the recorded decision on that issue.

- [x] The app is registered, deployed to development and installed on the dev site
- [x] The first line after `Decision:` is the decision, the rest is the reason (D-4)
- [x] The panel lists decision, reason, decider, date, source issue, labels, components and status active
- [x] Editing the comment updates the same decision; deleting it, or removing the prefix, keeps it (D-5)
- [x] Nothing is stored from a restricted comment or an issue with a security level (D-6)
- [x] A decision belongs to one project (D-3)

## Test plan (added by /dev:implement-ticket)
Tier: full (permissions and personal data: a bug stores or shows text someone should not see)
Seams:
- parseDecision(adfBody): the decision and reason in a comment body, or null. Misses how Jira builds ADF.
- captureComment(event, {jira, store}): what gets stored for a comment event. Misses Forge's real event and storage.
- the running app on the dev site: trigger, storage, panel.
Baseline: none: no code at Base

| What | Kind | Proof | Expected value comes from |
|---|---|---|---|
| first line after `Decision:` is the decision, rest is the reason; no prefix gives nothing | unit | decision.test.js | D-4, worked examples |
| stored fields, status active, project of the issue | unit | capture.test.js | spec F1, D-3 |
| restricted comment or secured or unreadable issue stores nothing | security | capture.test.js | D-6 |
| the same comment again (edit, redelivery) keeps one decision, keeps decider, date and status | idempotency | capture.test.js | D-5 |
| an edit that removes the prefix keeps the decision; a self-generated event does nothing | unit | capture.test.js | D-5 and T-1 compare.md, R2.4 |
| app builds and deploys; a real comment shows on the real panel; an edit changes the same row | smoke | `forge lint`, `forge deploy`, dev site | ticket Proof line |

Not applicable:
- integration: Forge custom entities have no local store; the dev site run covers write then read.
- concurrency: one writer per comment id; the status a person changes arrives with #27.

## Result

**Goal:** a person comments `Decision: ...` on an issue and sees the decision on that issue.

**Changed:** new Forge app `decision-hook` in `app/`: comment trigger, `parseDecision`, `captureComment`, custom entity `decision`, issue panel. Test added after review: `comment.test.js` (a Jira failure asks for redelivery).

**Proof:** `node --test` in `app/`: 19 pass, 0 fail. `npm run lint`: no output. `forge deploy -e development`: Deployed. Dev site: DESIGN-2 shows a two-line decision and a one-line decision, edits update the same row; DESIGN-1 shows `Labels: dh-spike`.
**Verdict:** VERIFIED for capture, edit, panel and labels on the dev site.
**Not verified on the dev site:** components (no issue there has one), a restricted comment or secured issue (unit tests with fakes only, D-6), comment deletion (no delete trigger exists), redelivery after a real Jira failure.

**Review:** Standards, Spec, Impact, Adversary (inputs on opus, timing on sonnet).
Fixed: one-line decision never saved (`EMPTY_PROPERTY_VALUE`, reproduced on the dev site); a slow create run overwriting a newer edit; a JSM internal note being stored; a lost decision on a Jira error; date nodes dropped; task items run together; a quoted decision captured again; README claim; 403/404 now logged.
Stays: restricted after capture -> #29; `projectId` and `issueKey` stay old after an issue move until the comment is edited; get and set are not atomic (`shortcut:` in `capture.js`); prerelease pins come from the `forge create` template.

**ASK:**
- ASK: is `Decision:` matched in any letter case -> yes.
- ASK: `Decision:` alone on its line -> the next line is the decision, as people also write it that way.
- ASK: comment restricted after capture -> separate bug #29, as it needs a delete trigger and a read-time check.

**Follow-up:** #29.

**Applied:** dev:test-plan, dev:test-tdd, dev:review-code (dev:review-impact inside it).
