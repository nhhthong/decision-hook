# 29: A decision stays visible after its comment is restricted

## Summary
Decisions captured from public Jira comments are re-checked for comment readability at read time, hiding any decision whose source comment is later restricted while keeping deleted-comment (`D-5`) and form-recorded (`form:*`) decisions visible.

## Spec
- `R1.1`: spec F1, capture from Decision: comment (`D-5`, `D-6`)
- `R0.6`: spec §2.4, app.rovo metadata required (project-wide Rovo agent read path)

## Expected outcome
- ✅ A decision whose comment is restricted after capture is hidden from the issue panel, conflict warnings, and Rovo agent
- ✅ A decision whose comment is deleted stays visible (`D-5`)
- ✅ A form-recorded decision (`form:*`) stays visible when the issue is visible

## Case study
Without restricted-comment scopes (`D-6`), Jira sends no event when an author restricts an existing comment, and `jira.getComment` returns `null` (404/403) for both a restricted comment and a deleted one. Checking only the issue in `sourceVisible` leaked restricted comment text on the panel, in conflict warnings, and in `listDecisions`. Adding a read-time `jira.getComment` check alone would violate `D-5` by hiding deleted comments too, so the app also subscribes to `avi:jira:deleted:comment` to mark `commentDeleted: true` on deletion and isolates per-item `getComment` failures in `panelData`.

## Install
- `app/manifest.yml`: adds trigger `decision-comment-deleted` (`avi:jira:deleted:comment`), function `on-comment-deleted`, and boolean attribute `commentDeleted` on entity `decision`.

## Implementation

### Read-time visibility check (`app/src/domain/visible.js`, `app/src/domain/panel.js`)
`sourceVisible(decision, projectId, jira)` checks the source issue first, bypasses `jira.getComment` for `form:*` and `commentDeleted` decisions, and otherwise verifies `commentVisible(comment)` (`comment && !comment.visibility && comment.jsdPublic !== false`). `panelData` filters both `decisions` and `conflicts` through `safeVisible`, catching per-item Jira errors so a 429 does not break the panel.

```mermaid
flowchart TD
  Start["sourceVisible(decision, projectId, jira)"] --> Issue["jira.getIssue(decision.issueId)"]
  Issue --> IssueOk{"visible & same project?"}
  IssueOk -- no --> Hide["return false"]
  IssueOk -- yes --> Bypass{"form:* or commentDeleted?"}
  Bypass -- yes --> Show["return true"]
  Bypass -- no --> Comment["jira.getComment(issueId, commentId)"]
  Comment --> CommentOk{"commentVisible(comment)?"}
  CommentOk -- yes --> Show
  CommentOk -- no --> Hide
```

### Deleted-comment tracking (`app/src/domain/capture.js`, `app/src/handlers/comment.js`)
`onCommentDeleted` (wrapped in `retrying`) invokes `markCommentDeleted(event, { store })`, which sets `commentDeleted: true` on an existing stored decision when its comment is deleted, and `captureComment` preserves `commentDeleted` across edits.

```mermaid
sequenceDiagram
  participant Jira
  participant Handler as onCommentDeleted
  participant Domain as markCommentDeleted
  participant Store as decisionStore
  Jira->>Handler: avi:jira:deleted:comment
  Handler->>Domain: markCommentDeleted(event, store)
  Domain->>Store: get(commentId)
  Store-->>Domain: existing decision
  Domain->>Store: set(commentId, commentDeleted true)
```

## Decisions and lessons
- `D-5`: Comment delete keeps the decision; `avi:jira:deleted:comment` marks `commentDeleted: true` so read-time checks distinguish deleted comments from restricted ones.
- `D-6`: Do not request restricted-comment scopes; enforce `commentVisible` at both capture time (`captureComment`) and read time (`sourceVisible`).
- `N-4`: A comment restricted after capture stayed visible until `panelData` also filtered own-issue decisions through `sourceVisible`.
