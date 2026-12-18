# Compare: ui-optional-m4

## Rubric (written before either draft; the subagents never see it)
- Coverage: R3.1, R3.2, R6.1, R7.1, R7.2, R8.1 each have a ticket whose Proof shows it done.
- Grounding: fewest assumptions with no source in the brief.
- Risk first: the riskiest unknown (billing for LLM, Graph real data, D-15 deadline) sits in the first tickets.
- Slices: each ticket is verifiable alone and fits one session.
- Reuse: builds on `panelData`, `findCandidates`, resolvers, stores instead of rebuilding them.
- Deadline: 2026-12-19 23:00; D-15 fallback (scope removal) is a real ticket outcome, not an afterthought.

## Scores (1-5 per criterion)
- Coverage: forward 5, backward 5. Both cover R3.1, R3.2, R6.1, R7.1, R7.2, R8.1.
- Grounding: forward 4 (12 assumptions), backward 3 (16 assumptions, each flagged for a check on dev).
- Risk first: forward 3 (seed first, no early answer for the Graph deadline), backward 5 (Graph spike first, costs no app code).
- Slices: forward 3 (F1 is page plus seed plus list; F4 spans two screens), backward 4 (B2 is the largest).
- Reuse: forward 4, backward 4.
- Deadline: forward 4 (F7 removes scopes at the end), backward 5 (no Graph scope reaches `app/manifest.yml` unless real data exists).
- Total: forward 23, backward 26. Base: backward.

## Rows (7 forward and 7 backward tickets)
- Both (6): page R3.1 (F1+F3 / B2), states R3.2 (F4 / B2+B5), seed and delete R6.1 (F1+F2 / B3), LLM (F5 / B4), Graph (F6 / B6), demo walk (F7 / B7).
- Backward only (1): B1 Graph spike. Kept first: the D-15 date makes "does real data exist" the riskiest unknown.
- Forward only (0): F2 is folded into B3 (rerunnable seed needs delete), F3 into B2.
- Order conflicts (3):
  - F5 blocked by F4 vs B4 blocked by B2. Keep B2: the LLM switch lives on the project page. F4 is not needed.
  - F6 blocked by F4 vs B6 blocked by B1 and B5. Keep B1 only. B5 does not gate Graph: the Graph call loads apart from `list`. Merge order of `frontend/index.jsx` is handled by landing tickets one at a time.
  - F1 seed in the first ticket vs B3 after B2. Keep B2 first: the buttons need the page, and a page with the three lists is verifiable alone.
- Fewer than half in Both? No (6 of 7), so no `clarify-grill`.

## Changes to the base
- T-1 (spike): scoped to the existing spike app (its graph scopes are already granted), so no new scope for the production app.
- T-3: the demo data serves the spec section 2.4 script (decision comment, an issue against a decision, `check_against_decisions`); backward wrongly said the script is undefined.
- T-4: from forward, the LLM never adds a candidate; from backward, it may drop one it judges not conflicting. Settled in the ticket (source silent): score the three, drop the non-conflicting, never add. Candidate text only goes to the LLM, never to the viewer.
- T-7: from forward, record the D-15 outcome in notes before 2026-12-20 and remove graph scopes if T-6 was not shipped.
- T-5 is blocked by T-2 only; T-6 by T-1 only.

## New open points
- None for an outside person. Four questions a run answers, each inside one ticket's step 2: `jira:projectPage` works with the shared resolver (T-2); an index on the deployed `conflict` entity deploys cleanly (T-2); `ignoreSelf` drops app-made issue and comment events (T-3); `@forge/llm` works from a trigger function (T-4).

## Risks
- Graph real data may not exist (T-1). Watch: stop at the deadline, log `D-n`, cancel T-6 with `plan-ticket-change`.
- Seed creates real issues and comments (T-3). Watch: delete only issues with label `dh-demo`.
- The `llm` module and `write:jira-work` need a major version deploy and `--confirm-scopes`, each approved by the user (Always pause).
- T-4 live success needs the payment method (O-8, owed by the user); the fallback proof does not.
- T-2 is the largest ticket; split off the history list if it overruns one session.
