# decision-flow-v2: capture, check and re-check in one flow

## Summary
Decision Hook now reads every new comment on every issue, suggests decisions for a person to approve, and checks open tickets against active decisions with Forge LLM on every check. The guarantee: only a person creates, replaces or retires a decision, and a Done ticket is never checked (D-49, D-9, D-21, D-51).

## Spec
- `R1.1`: capture from a comment (`Decision:` records directly; English cues go to a review queue)
- `R1.2`: the "Record decision" button is gone; MCP `record_decision` only suggests
- `R1.3`: stored fields, active and superseded, now also retired
- `R2.1`: conflict check on create and update, now also on comments, parent epic and linked issues
- `R2.2`: conflict shown on the issue panel, now re-checked when a decision is saved
- `R2.3`: "Not a conflict" stays; three dismissals ask "still valid?"
- `R3.1`: project page lists decisions, conflicts, history and pending suggestions
- `R5.3`: MCP `record_decision`
- `R6.1`: Seed and Delete demo data, rerunnable (now 32 issues, 75 comments)
- `R7.1`: LLM judges candidates; no site switch, a per-site hourly budget instead

## Expected outcome
- ✅ A Done ticket gets no candidates, no LLM call, and loses its open conflict rows (#107, D-51)
- ✅ Seed makes an epic, a child, Done tickets and answers for scoring; it finishes inside 25 s (#108, N-65, N-72)
- ✅ The LLM judges every check; when it fails the first 3 rule candidates stay, marked "Not checked by the AI" (#109, D-55)
- ✅ A new comment runs a check with at least 2 shared keywords (#110, D-58)
- ✅ Cue comments become pending suggestions; approve needs the right to comment (#111, D-56, D-57)
- ✅ The model extracts a short decision text and drops non-decisions (#112, D-60)
- ✅ The Record button is gone; MCP suggests, a person approves (#113, D-59)
- ✅ A saved decision re-checks open tickets through a queue (#114, D-61, D-62)
- ✅ Parent epic and linked issues join the candidates (#115, D-63)
- ✅ "Replaces X?" offers to supersede the old decision (#116, D-64)
- ✅ Retire withdraws a decision without a replacement (#117, D-53)
- ✅ Docs and a demo walk on dev (#118, N-70 to N-72)
- ❌ A real 429 from the model was not reached: the hourly budget sits below the platform's per-minute limit. Error, timeout and 429 share one unit-tested branch (N-71).
- ❌ No production site ran 2.4.0 when this note was written (D-67, N-73).

## Case study
A decision saved by a person can contradict tickets that are already open. Checking them inside the save would exceed the 25 s resolver limit, and a bulk job that falls back to keyword matches would flood tickets with unverified warnings. The save queues one job on the Forge async queue `recheck`. The consumer `on-recheck` runs up to 300 s, searches open tickets by JQL, keeps those the same rules accept, and asks the model once per 10 tickets. A batch the model could not judge stores nothing (D-62). Jobs skip a ticket that already has a row or a dismissal, so at-least-once delivery is safe (D-61).

## Install
- Forge async events queue `recheck` and consumer `recheck-consumer` (function `on-recheck`, timeout 300 s): the re-check loop outlives a resolver call.
- Custom entity `suggestion` (indexes `by-issue`, `by-project`) and index `by-decision` on `dismissal`: pending suggestions and the "still valid?" count. Indexes take about 5 minutes to become ACTIVE after a deploy (N-14, D-67).
- `@forge/llm` through `handlers/llm.js`: the model call, under the budget key `llm:calls:<UTC hour>`, 300 calls per site per hour (D-54, D-66).

## Implementation

### Comment to suggestion (`app/src/domain/suggest.js`, `app/src/domain/extract.js`)
`handlers/comment.js` receives a new comment. `Decision:` comments go to `capture.js`. Other comments go through `cueDecision`; a match is sent to the model once, which answers `isDecision` or a short imperative text. An error or a used-up budget keeps the rule text. `suggestComment` stores a `suggestion` row keyed by comment id.

```mermaid
flowchart TD
  C["new comment"] --> D{"starts with Decision:?"}
  D -- yes --> R["capture.js records the decision"]
  D -- no --> Q{"matches an English cue?"}
  Q -- no --> X["nothing stored"]
  Q -- yes --> M["extract.js: one model call"]
  M --> N{"model says not a decision?"}
  N -- yes --> X
  N -- no --> S["suggestComment: pending row"]
  M -. "error or budget used up" .-> S
```

### Suggestion lifecycle (`app/src/domain/suggest.js`)
A pending row is approved by a person who may comment on the issue. Approve deletes the row and saves the decision through `saveDecision`. Reject keeps the row so the comment is not suggested again. `replacement` adds "Replaces X?" and "Approve and replace" (D-64).

```mermaid
stateDiagram-v2
  [*] --> pending: suggestComment / proposeDecision
  pending --> approved: approveSuggestion
  pending --> rejected: rejectSuggestion
  approved --> [*]: row deleted
  rejected --> [*]: row kept, never suggested again
```

### Ticket and comment check (`app/src/domain/check.js`, `candidates.js`, `rerank.js`)
`checkIssue` runs on create and on changes to checked fields; `checkComment` runs on a new comment. Both skip a Done ticket. The candidates are up to 20 rule matches plus the parent epic and linked issues (D-63), and the demo label never counts as a shared label (D-65). The model keeps the real conflicts. Without a verified answer the first 3 candidates are stored as `unverified`.

```mermaid
flowchart TD
  E["issue event or comment"] --> G{"selfGenerated or Done?"}
  G -- yes --> Z["return, drop open rows if Done"]
  G -- no --> F["findCandidates: rules plus parent and links"]
  F --> L["rerank.js: LLM keeps real conflicts"]
  L --> V{"model answered?"}
  V -- yes --> W["conflict rows, verified"]
  V -- no --> U["first 3 candidates, unverified"]
```

### Re-check on a new decision (`app/src/domain/recheck.js`, `app/src/handlers/recheck.js`)
`approveSuggestion`, `recordDecisionByKey` (record.js) and supersede (supersede.js) each queue a job once the decision is saved. `recheckDecision` builds JQL with `recheckJql`, scores tickets in batches of `RECHECK_BATCH` (10) with `scoreTickets` and writes conflict rows.

```mermaid
sequenceDiagram
  participant Save as saveDecision
  participant Queue as queue recheck
  participant Consumer as on-recheck
  participant Jira
  participant Model as Forge LLM
  Save->>Queue: push decisionId, projectId
  Queue->>Consumer: deliver job
  Consumer->>Jira: JQL search of open tickets
  Consumer->>Model: one call per 10 tickets
  Model-->>Consumer: tickets that conflict
  Consumer->>Consumer: store conflict rows
```

### Seed and project page (`app/src/domain/demo.js`, `overview.js`, `list.js`)
The seed creates the first issue and the epics in turn and the rest side by side, then runs the rule check on all of them, so no model call runs inside 25 s (D-52, D-60, N-65). The project page reads up to 60 decisions and 60 open conflicts, 20 at a time; MCP and Rovo keep 20 decisions (D-66).

## Decisions and lessons
- D-49: the flow was chosen by the user in chat after a prototype; a person always approves.
- D-51: Done means `statusCategory.key = done`, not a status name.
- D-54: the budget counter reads then writes, so it can overshoot by a few calls; the platform quota still stops real overspend.
- D-62: a bulk job fails closed; no keyword fallback.
- D-66: budget 300 per hour; seed 32 issues; page caps 60.
- N-64: `app/.gitignore` lists `node_modules/` with a slash, which does not ignore a symlink; `git add -A app` committed the symlink once.
- N-65: sixteen issues made one after the other timed out at 25 s; the first issue and epics go in turn, the rest side by side.
- N-71: a hand-made budget burn (120 edits) proved the "budget used up" logs; a real 429 stays unproven.
- N-72: 32 issues seed in 19 to 25 s; the margin to the 25 s limit is about 3 s.
- Found by rehearsal, not by a test: an `avi:jira:updated:issue` event can arrive without `changelog`; `checkIssue` crashed until `changelog?.items?.some` (PR #130).
