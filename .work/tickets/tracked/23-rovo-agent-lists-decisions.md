# 23: Rovo agent with one read-only action that lists related decisions

**Type:** feature
**Parent:** core-m2
**Requirements:** R4.4
**Blocked by:** 22 (done)
**Status:** in-review
**New infrastructure:** rovo:agent and action modules
**Files:** app/
**Proof:** In Rovo Chat on the dev site the agent returns the decision recorded by T-1
**Step:** deliver
**Tracker:** https://github.com/nhhthong/decision-hook/issues/23
**Base:** 4cb98da
**Baseline:** green (`node --test`, 43 pass)

**What to build:** A person asks the agent about decisions and gets the recorded ones. Deployed early so that a safety screening problem shows early.

- [x] The agent and one read-only action are deployed to development
- [x] The action returns only decisions of a project the caller can browse
- [x] A blocked screening does not stop the other tickets

## Test plan (added by /dev:implement-ticket)
Tier: full (permissions: a bug shows a person decisions they may not read)
Seams:
- listDecisions({projectKey}, {decisions, jira}): jira reads as the person asking.
- the running agent in Rovo Chat on the dev site.

| What | Kind | Proof | Expected value comes from |
|---|---|---|---|
| returns the project's decisions, newest first, with reason, source issue, date and status | unit | list.test.js | ticket, spec F4 |
| a project the person cannot browse returns nothing and reads no decision | security | list.test.js | ticket criterion, D-3 |
| a decision whose source is unreadable, secured or moved is left out | security | list.test.js | D-3, D-6 |
| hidden decisions take no place and are not counted (added in review) | security | list.test.js | ticket criterion |
| at most twenty listed and sixty sources read; the answer says when it is incomplete | unit | list.test.js | review finding |
| one unreadable source leaves only that decision out; a lower-case key works | unit | list.test.js | review finding |
| a missing or malformed project key asks for one | unit | list.test.js | trust boundary: the value comes from the model |
| the agent answers with a recorded decision | smoke | Rovo Chat on dev site | ticket Proof line |

Not applicable:
- integration: Forge custom entities have no local store; the dev site run covers it.

## Result
Goal: a person asks the Rovo agent what a project decided and gets only what they may read.
Changed: agent `Decision Hook`, action `list-decisions`; Jira client now works as app or as user.

Proof:
- `node --test`: 52 pass, 0 fail; `npm run lint` and `forge lint` clean.
- Deploy to development passed, so the agent was not blocked by screening.
- Rovo Chat on the dev site: "What has this project decided?" and "What has project design decided?" return the three DESIGN decisions, including those captured by #22; "What has project ZZZ decided?" says there is no such project.
Verdict: VERIFIED.

Review (dev:review-code, five axes):
- Fixed: hidden decisions were counted in `older`; twenty hidden newest decisions emptied the list; one failed Jira read lost the answer; lower-case keys were refused; the prompt asked for a key before calling the action.
- Kept: a comment restricted after capture is still returned, now project-wide in chat (#29).
- Not run live: a person without browse permission, a person who has not consented to the app, a secured source read as a viewer (fakes only).

ASK: how does the action limit what it returns? -> it reads Jira as the person asking (D-20).
Applied: dev:test-plan, dev:test-tdd, dev:review-code, dev:review-impact, dev:review-pr.
