# 116: Supersede suggestion for an older decision

**Type:** feature
**Parent:** decision-flow-v2
**Requirements:** R1.3
**Blocked by:** #112
**Status:** done
**Tracker:** https://github.com/nhhthong/decision-hook/issues/116
**New infrastructure:** none
**Files:** app/src/domain/suggest.js, app/src/domain/supersede.js, app/src/domain/panel.js, app/src/domain/overview.js, app/src/resolvers/index.js, app/src/frontend/index.jsx, app/src/frontend/project.jsx, app/test/suggest.test.js
**Proof:** on dev "Actually let's go with GraphQL" after a REST decision shows "Replaces X?" with a button that supersedes it
**Step:** close
**Base:** bc98b38
**Baseline:** green: 203 pass

**What to build:** A suggestion or a fresh decision that looks like it reverses an active decision asks "Replaces X?", and only a person answers yes.

- [x] A new suggestion or decision is compared with the active decisions of the project
- [x] A likely replacement shows "Replaces X?" with a button that supersedes it; only a person supersedes (D-9)
- [x] Declining keeps both active

## Test plan (added by /dev:implement-ticket)

Tier full. `cd app && npm test` (suggest.test.js), `npm run lint`. On dev: comment "Actually let's go with GraphQL for the partner API." on DESIGN-99, then Approve and replace.

## Result

Goal: a reversal does not leave two contradicting decisions active without anyone asking.
Changed: `likelyReplaced` and `replacement` (keywords, at least one shared and half of the shorter text, visible decisions only); `panelData` and `projectOverview` add `replaces`; `replaceDecision` resolver marks the old decision superseded by the new one (needs comment rights on both issues); buttons "Approve and replace" (suggestion) and "Supersede it" (decision of the last 24 hours); stop words "actually instead let lets".
Proof: `cd app && npm test` 225 pass, lint clean. Dev (app 4.14.0): the GraphQL comment on DESIGN-99 shows a suggestion with `Replaces "Use REST, not GraphQL, for the public partner API"?`; Approve and replace made the new decision active and, after reload, the REST decision left the list. The conflict list kept the old decision until reload; fixed in the UI afterwards (checked by lint and the suite, not clicked again on dev). VERIFIED for the replace path; "Supersede it" on a decision and the conflict list update without reload were walked later on EO (N-71).
Known limit: keyword overlap cannot tell a reversal from a refinement; declining is just not clicking, and after one day a decision stops asking. Decision: D-64.
