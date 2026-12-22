# 70: Submit on Devpost and check the link and video signed out

**Type:** task
**Parent:** submission-m5-m7
**Requirements:** R12.8, R12.9, R12.10
**Blocked by:** #66, #67, #68
**Status:** done
**Tracker:** https://github.com/nhhthong/decision-hook/issues/70
**New infrastructure:** none
**Files:** .work/notes.md
**Proof:** The Devpost submission page shows the entry; the install link and the video open in a signed-out browser; a D-n line records the production freeze
**Step:** close
**Base:** dee0309
**Baseline:** none: submission record

**What to build:** the entry is in before the internal deadline (20:00 on 22/12, 7 hours before the hard 03:00 23/12 VN deadline) and production is frozen. The user uploads the video and clicks submit; the agent checks the result.

- [x] The user uploads the final video to YouTube as public and fills the Devpost form: Software Teams, both bonuses (MCP and Agents), install link, video, description
- [x] The install link and the video are opened in a signed-out browser and both load
- [x] A D-n line records the production freeze: no deploy until the results (about 2027-02-16)
- [x] The submission time and page are recorded as a N-n line

## Test plan (added by /dev:implement-ticket)

Signed-out HTTP verification of the YouTube video (`https://youtu.be/SZSyR2SxjpI`) and production Sharing install link, plus Devpost submission page confirmation.

## Result

Submitted on 2026-12-22 at 09:25 UTC+7: https://devpost.com/software/decision-hook (N-61). Public YouTube demo (`https://youtu.be/SZSyR2SxjpI`, oEmbed HTTP 200) and production Sharing install link (HTTP/2 200) both verified signed out. Production app 2.3.0 is frozen until results (D-48). Note: Devpost's Bonus Prize dropdown is single-select, so Best app with Atlassian MCP was chosen (Rovo Agent is still documented in the project description and demo).
