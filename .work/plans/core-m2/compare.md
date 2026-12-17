# core-m2: comparison

## Rubric (written before the drafts)
- Coverage: every requirement has a ticket whose Proof shows it done.
- Grounding: fewest assumptions with no source in the brief.
- Risk first: the riskiest unknown sits in the first tickets.
- Slices: each ticket is verifiable alone and fits one session.
- Reuse: builds on what spike/ already proved instead of rediscovering it.
- Deadline: the milestone exit ("create a decision, create a contrary issue, see the warning") is reached as early as possible.
- Permission: nobody sees or stores a decision or issue text they should not (D-2, D-6).

## Scores and base
Base: forward. Coverage: both cover all. Grounding: backward better (it cites docs for panel visibility, restricted comments, agent screening). Risk first: forward (the untried comment event is ticket 1; backward opens with a skeleton). Slices: forward (B1 shows no behaviour, B5 holds two). Reuse: even. Deadline: forward. Permission: even.

## Rows (5 capabilities in Both plus the agent; 1 backward only; 0 forward only; 1 order conflict)
- F1 = B2 capture from comment: Both, keep. B1 skeleton: backward only, folded into it (infrastructure arrives with the first ticket that needs it).
- F4 = B3 rule check: Both, keep.
- F5 = B4 dismissal: Both, keep.
- F2, F6 = B5 record button and supersede: Both, kept split as in forward.
- F3 = B1 (agent part): order conflict. Backward deploys an agent with no action in the skeleton; forward deploys it with one read action after capture. Forward kept: a blocked screening then cannot stop ticket 1.

## Assumptions that clash or lack a source
- App identity: forward reuses the spike app id; backward registers a new app. Changes the user's steps, so settled now: new app (clean name, no spike installs or scopes). Rejected: reuse.
- Location: forward `app/`, backward repo root. `app/` (keeps the root for docs beside spike/).
- jira:issuePanel is not on an issue until someone adds it (backward; seen in #5). Risk carried by ticket 3: check a fresh issue; if absent, the user decides between an admin step and jira:issueContext.
- Settled inside their ticket: records keyed by issue id (1); a comment that loses the prefix keeps its decision (1); at most three candidates shown (3).

## Change against the first draft
Added: supersede (both drafts had it). Dropped: the separate comment edit/delete ticket (inside ticket 1). Edges: supersede waits on 3 and 5.
