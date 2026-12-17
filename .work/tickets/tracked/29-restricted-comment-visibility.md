# 29: A decision stays visible after its comment is restricted

**Type:** bug
**Parent:** core-m2
**Requirements:** R0.6, R1.1
**Blocked by:** 22 (done)
**Status:** done
**New infrastructure:** none
**Files:** app/manifest.yml, app/src/domain/visible.js, app/src/domain/panel.js, app/src/domain/capture.js, app/src/handlers/comment.js, app/src/index.js, app/test/visible.test.js, app/test/panel.test.js, app/test/list.test.js
**Proof:** A decision from a comment restricted after capture disappears from panel decisions, conflict warnings, and Rovo listDecisions, while a deleted comment's decision stays visible (D-5)
**Step:** close
**Tracker:** https://github.com/nhhthong/decision-hook/issues/29
**Base:** fa12c71
**Baseline:** green (`node --test`, 63 pass; `npm run lint` clean)

**What to build:** Hide a comment-sourced decision at read time when its comment is no longer readable (`getComment` returns null or restricted), while keeping decisions from deleted comments (`avi:jira:deleted:comment` -> `commentDeleted: true`, D-5) and form-recorded decisions (`form:*`).

- [x] A decision whose comment is restricted after capture is hidden from the issue panel, conflict warnings, and Rovo agent
- [x] A decision whose comment is deleted stays visible (D-5)
- [x] A form-recorded decision (`form:*`) stays visible when the issue is visible

## Test plan (added by /dev:implement-ticket)
Tier: full (security/privacy boundary: prevents restricted comment text leaking to unauthorized viewers)
Seams:
- `sourceVisible(decision, projectId, jira)` + `panelData` + `listDecisions`: hides restricted/unreadable comment decisions, keeps deleted-comment and form decisions.
- `markCommentDeleted(event, { store })`: marks `commentDeleted: true` on `avi:jira:deleted:comment`.

| What | Kind | Proof | Expected value comes from |
|---|---|---|---|
| hides a decision whose comment returns null or restricted visibility in sourceVisible, panelData, and listDecisions | security | visible.test.js | ticket, D-6 |
| keeps a decision whose comment was marked deleted (D-5) and keeps form-recorded decisions | unit | visible.test.js | ticket, D-5 |
| markCommentDeleted marks existing decision commentDeleted: true and ignores missing | unit | visible.test.js | ticket, D-5 |

## Result

Goal: Hide comment-sourced decisions at read time when their comment is restricted after capture, while keeping deleted-comment (`D-5`) and form-recorded (`form:*`) decisions visible.
Changed:
- Added `commentVisible` helper and updated `sourceVisible` in `app/src/domain/visible.js` to check `jira.getComment` for non-form, non-deleted comment decisions (`comment && !comment.visibility && comment.jsdPublic !== false`).
- Updated `panelData` in `app/src/domain/panel.js` to filter both `decisions` and `conflicts` through `sourceVisible` with per-item error isolation (`safeVisible`).
- Added `markCommentDeleted` in `app/src/domain/capture.js` (preserving `commentDeleted: true` on `captureComment` edits too) and wired `onCommentDeleted` in `app/src/handlers/comment.js` (wrapped in `retrying`) and `app/src/index.js`.
- Added `avi:jira:deleted:comment` trigger (`decision-comment-deleted`), `on-comment-deleted` function, and `commentDeleted: boolean` entity attribute in `app/manifest.yml`.
- Added 5 regression tests in `app/test/visible.test.js` and updated `app/test/panel.test.js` and `app/test/list.test.js` fakes.

Proof:
- `cd app && npm test`: `tests 68`, `pass 68`, `fail 0`
- `cd app && npm run lint`: exit 0 (clean)
- `forge lint` & `forge deploy -e development`: Deployed `2.16.0` to `development` (`No issues found`).
- Verdict: VERIFIED (unit/security/isolation tests, lint, and development deploy).

Decisions: `D-5`, `D-6` (applied).
Review (`dev:review-code #29`): Wrapped `onCommentDeleted` in `retrying`, extracted shared `commentVisible`, preserved `commentDeleted` in `captureComment`, added per-item error isolation in `panelData`, and guarded missing `comment` / non-string `commentId`.
Applied: `dev:debug-diagnose`, `dev:review-code`, `dev:review-impact`.
