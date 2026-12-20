# 65: Deploy to production with final scopes and no licensing

**Type:** task
**Parent:** submission-m5-m7
**Requirements:** R12.1, R0.7, R0.8, R0.9, R0.12
**Blocked by:** #55, #72
**Status:** ready
**Tracker:** https://github.com/nhhthong/decision-hook/issues/65
**New infrastructure:** none
**Files:** app/manifest.yml, .work/notes.md
**Proof:** forge lint in app/ prints no issues; forge deploy -e production succeeds; forge install list -e production shows the app; the manifest has no licensing block
**Step:**
**Base:**
**Baseline:**

**What to build:** the production environment holds the version judges will install, with every scope final before any install link exists (an install link cannot be undone and later scope changes need an admin to approve). Production is the environment the submitted link comes from (R0.9).

- [ ] The scope list in app/manifest.yml is compared with what the code calls; unused scopes removed, missing ones added, and the final list is recorded as a N-n line
- [ ] The manifest has no licensing block and no Marketplace listing is used (R0.7)
- [ ] N-24 is decided and recorded as a D-n line: decision text from restricted comments (D-6) is either kept out of the LLM call or the risk is accepted with the reason
- [ ] The user confirms the deploy in chat (deploy is on the Always pause list); `forge deploy -e production` runs, with `--approve MAJOR_VERSION_RULE` if the CLI asks
- [ ] The production deploy and its version are recorded as a N-n line

## Test plan (added by /dev:implement-ticket)

## Result
