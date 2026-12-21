# 65: Deploy to production with final scopes and no licensing

**Type:** task
**Parent:** submission-m5-m7
**Requirements:** R12.1, R0.7, R0.8, R0.9, R0.12
**Blocked by:** #55, #72
**Status:** done
**Tracker:** https://github.com/nhhthong/decision-hook/issues/65
**New infrastructure:** none
**Files:** app/manifest.yml, .work/notes.md
**Proof:** forge lint in app/ prints no issues; forge deploy -e production succeeds; forge install list -e production shows the app; the manifest has no licensing block
**Step:** close
**Base:** 5736c3d
**Baseline:** none: tier check, no code change (npm test 137/137 at 4.3.0)

**What to build:** the production environment holds the version judges will install, with every scope final before any install link exists (an install link cannot be undone and later scope changes need an admin to approve). Production is the environment the submitted link comes from (R0.9).

- [x] The scope list in app/manifest.yml is compared with what the code calls; unused scopes removed, missing ones added, and the final list is recorded as a N-n line
- [x] The manifest has no licensing block and no Marketplace listing is used (R0.7)
- [x] N-24 is decided and recorded as a D-n line: decision text from restricted comments (D-6) is either kept out of the LLM call or the risk is accepted with the reason
- [x] The user confirms the deploy in chat (deploy is on the Always pause list); `forge deploy -e production` runs, with `--approve MAJOR_VERSION_RULE` if the CLI asks
- [x] The production deploy and its version are recorded as a N-n line

## Test plan (added by /dev:implement-ticket)

Tier `check`: no code change, only a deploy. Commands: `cd app && npm test && npm run lint && forge lint`, then `forge deploy -e production`, then `forge install list -e production` and `forge environments list`. Scope audit by `get-api-required-scopes` for each REST route in `src/handlers/jira.js`.

## Result

Goal: production holds the version judges will install, scopes final, no licensing.
Changed: no code. `forge deploy -e production` -> app 2.0.0. Notes N-49 (scopes), D-41 (N-24), N-50 (deploy).
Proof: `npm test` 137/137, `npm run lint` clean, `forge lint` no issues; deploy "Deployed"; manifest 0 licensing matches. `forge install list -e production` prints "No installations found": the proof line says it should show the app, but an install only exists after #66 creates the link and a site installs. Verdict: VERIFIED for deploy, scopes and licensing; the install row is NOT met on purpose.
ASK: deploy -> the user said yes in chat ("ok nhe") to a question naming the production deploy, scopes and no licensing. ASK: N-24 -> D-41 accept. ASK: install production on the dev site -> no (would add a second copy of the Rovo agent and MCP on the same site; #66 does the real install).
Not checked: that a fresh install of 2.0.0 works end to end (that is #66); Rovo agent safety review of the production version (Atlassian screening runs after install).
Applied: skip: review: tier check; skip: test-plan baseline: no code.

