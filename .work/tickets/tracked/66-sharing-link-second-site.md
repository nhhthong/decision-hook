# 66: Create the Sharing install link and install on a second site

**Type:** task
**Parent:** submission-m5-m7
**Requirements:** R12.2, R12.3
**Blocked by:** #65
**Status:** ready
**Tracker:** https://github.com/nhhthong/decision-hook/issues/66
**New infrastructure:** none
**Files:** .work/notes.md
**Proof:** The link installs the app on a second site by a site admin, and the demo script runs there from an empty project without an error or a blank screen
**Step:**
**Base:**
**Baseline:**

**What to build:** one install link that people outside the organization can use, tested the way a judge will use it. The user does the console and install steps; the agent walks the demo (R12.2, R12.3). The milestone puts this test in M5 and the spec puts it in E0; O-3 asks which holds, so closing O-3 is the user's call.

- [ ] In the developer console, Distribution is set to Sharing (not "Sharing within organization"), and the link is created once (creating it again breaks the old link)
- [ ] The link is recorded as a N-n line
- [ ] A site admin on a second site installs the app from the link and accepts the scopes
- [ ] The demo script (spec 2.4) is walked on the second site; each defect is reported against the owning ticket, not fixed here
- [ ] The result is recorded, and O-3 is left for the user to close

## Test plan (added by /dev:implement-ticket)

## Result
