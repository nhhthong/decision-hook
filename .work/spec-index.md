# Decision Hook: spec index

Sources: `docs/resources/spec.md` (spec), `docs/resources/milestone.md` (milestone), `docs/resources/rule.md` (rule), kept unchanged. Indexed on 2026-12-17.
Markers: ✅ decided · ⚠️ open · ❌ blocked by an outside party.

## Requirements
| ID | Where in the source | Status |
|---|---|---|
| R0.1 | spec §1.1, built on Forge with a listed Atlassian product | ✅ |
| R0.2 | spec §1.1, app not published before 27/10/2026 | ✅ |
| R0.3 | spec §1.1, English video, description, test steps | ✅ |
| R0.4 | spec §1.4, five judging criteria and tie order | ✅ |
| R0.5 | milestone header, internal and hard submission deadlines | ✅ |
| R0.6 | spec §2.4, app.rovo metadata required | ✅ |
| R0.7 | spec §2.4 + rule "Rules", no licensing or Marketplace review | ✅ |
| R0.8 | spec §2.4, all scopes final before the install link | ✅ |
| R0.9 | spec §2.4, submitted link comes from production | ✅ |
| R0.10 | spec §2.4, function time limits | ✅ |
| R0.11 | spec §2.4 risks, main flow works without Rovo | ✅ |
| R0.12 | rule "Rules", no payment entry, ask before consent or admin steps | ✅ |
| R0.13 | spec §1.1, no unlicensed music or brands in video | ✅ |
| R0.14 | spec §2.4 "Môi trường" + milestone "Đã xong", dev site and CLI ready | ✅ |
| R1.1 | spec F1, capture from Decision: comment | ✅ |
| R1.2 | spec F1, "Record decision" button on issue | ✅ |
| R1.3 | spec F1, stored fields and active/superseded | ✅ |
| R2.1 | spec F2, rule check on issue create and update | ✅ |
| R2.2 | spec F2, conflict shown on issue panel | ✅ |
| R2.3 | spec F2, "Not a conflict" button | ✅ |
| R2.4 | spec E3, ignore events the app caused | ✅ |
| R3.1 | spec F3, project page: decisions, conflicts, history | ✅ |
| R3.2 | milestone M4 E4, empty, error and loading states | ✅ |
| R4.1 | spec F4, agent answers why | ✅ |
| R4.2 | spec F4, agent lists related decisions | ✅ |
| R4.3 | spec F4, record a decision in chat | ✅ |
| R4.4 | milestone M2, deploy agent early for safety review | ✅ |
| R5.1 | spec F5, get_decisions_for | ✅ |
| R5.2 | spec F5, check_against_decisions | ✅ |
| R5.3 | spec F5, record_decision | ✅ |
| R5.4 | spec F5 + E6, skill.md and Claude Code connection guide | ✅ |
| R5.5 | milestone M1, four-step MCP success test and fallback | ✅ |
| R5.6 | spec E6, tools run as app identity | ✅ |
| R6.1 | spec F6, create and delete dh-demo data, rerunnable | ✅ |
| R7.1 | spec F7, LLM judges top 3 candidates, switch and fallback | ✅ |
| R7.2 | spec F7, llm module main-llm, model claude | ✅ |
| R8.1 | spec F8, Teamwork Graph context layer (dropped: D-38) | ✅ |
| R9.1 | spec F9, capture and show decisions in Confluence (dropped: D-16) | ✅ |
| R10.1 | rule 1, hello-world with issue panel and app.rovo | ✅ |
| R10.2 | rule 2, one rovo:mcp tool on production | ✅ |
| R10.3 | rule 3, update trigger delay, loop, changed fields | ✅ |
| R10.4 | rule 4, Forge LLM list and chat | ✅ |
| R10.5 | rule 5, one Teamwork Graph query, scopes and admin | ✅ |
| R10.6 | rule 6, Jira + Confluence sharing custom entities | ✅ |
| R10.7 | rule goal + milestone M1, SPIKE.md and keep/drop proposal | ✅ |
| R10.8 | spec E0, install test on a second site during spike | ✅ O-3 closed 2026-12-21 (D-44, met by #66) |
| R11.1 | spec E1, manifest, custom entities, permissions, environments | ✅ |
| R12.1 | milestone M5, production deploy | ✅ |
| R12.2 | milestone M5, one "Sharing" install link | ✅ |
| R12.3 | milestone M5, outsider installs on second site and runs demo | ✅ |
| R12.4 | milestone M6, English README | ✅ O-6 closed 2026-12-21 (D-47) |
| R12.5 | spec §1.1, feature description and technology explanation | ✅ |
| R12.6 | milestone M6, MCP and Agents bonus write-ups | ✅ |
| R12.7 | spec §2.4 demo script + milestone M6/M7, public video under 5 minutes | ✅ |
| R12.8 | milestone M7, Devpost form, Software Teams category | ✅ |
| R12.9 | milestone M7, check link and video signed out | ✅ |
| R12.10 | milestone M7, freeze production until results | ✅ |
| R12.11 | milestone M0, Devpost registration | ✅ O-7 closed 2026-12-20 |
| R12.12 | milestone M4 + "Trước 1/1/2027", payment method and billing warning | ✅ O-8 closed 2026-12-20 |

## Epics
- e0-risk-spike (#4): R10.1, R10.2, R10.3, R10.4, R10.5, R10.6, R10.7, R10.8. cut; R10.8 met by #66 (D-44). #5 hello-world panel on dev site. #6 MCP tool works on production. #7 update trigger measured. #8 Jira and Confluence share data. #9 Forge LLM answers through a tool. #10 Graph query works, recommends dropping F8, F9.
- core-m2 (#21): R11.1, R1.1, R1.2, R1.3, R2.1, R2.2, R2.3, R2.4, R4.4. cut (done). #22 comment capture shows on the issue panel. #24 possible conflicts. #25 Not a conflict. #23 Rovo agent lists decisions. #26 Record decision button. #27 Supersede active decision. #29 Hide restricted-comment decisions.
- ai-mcp-m3 (#38): R4.1, R4.2, R4.3, R5.1, R5.2, R5.3, R5.4, R5.5, R5.6. cut (#39-#45 done; #45 verified 4-step MCP flow on dev site). #39 rovo:mcp and get_decisions_for. #40 check_against_decisions. #41 record_decision MCP. #42 Rovo why-answers. #43 Rovo record decision. #44 skill.md and Claude Code guide. #45 4-step MCP verification.
- ui-optional-m4 (#48): R3.1, R3.2, R6.1, R7.1, R7.2, R8.1 (dropped, D-38). cut. #49 Graph real-data spike (done, no-go D-38). #50 project overview page. #51 seed and delete demo data. #52 LLM re-score with switch. #53 issue panel states. #54 Graph context (dropped, D-38). #55 walk the demo script. R9.1 dropped (D-16); R12.12 closed (O-8).
- submission-m5-m7 (#63): R12.1, R12.2, R12.3, R12.4, R12.5, R12.6, R12.7, R12.8, R12.9, R12.10. done. #64 MCP with Rovo off (done, O-6 closed D-47). #65 production deploy with final scopes (done, app 2.3.0 N-59). #66 Sharing link and second-site install (done, vnj-ss N-54..N-56). #67 English README (done, D-45). #68 Devpost texts (done, N-61). #69 video script (dropped, D-46; final 1080p video uploaded https://youtu.be/SZSyR2SxjpI). #70 submit and freeze (done, N-61, production frozen D-48). #72 move the panel to issueContext (done, N-45/N-47). R10.8 met by #66 (D-44).
- decision-flow-v2 (#106): R1.1, R1.2, R1.3, R2.1, R2.2, R2.3, R3.1, R5.3, R6.1, R7.1. cut (D-49, D-50). #107 Done tickets not checked. #108 seed v2 with answers. #109 LLM always judges. #110 comment conflict check. #111 suggestion queue. #112 LLM extracts. #113 remove Record, MCP suggests. #114 new decision re-checks. #115 epic and links. #116 supersede suggestion. #117 Retire and still valid. #118 docs and demo walk. Production freeze ended by D-67 (app 2.4.0).

## Open points
- ✅ O-1: D-15.
- ✅ O-2: D-16.
- ✅ O-3 (closed 2026-12-21): D-44, the milestone holds: the second-site install test is #66 in M5. Owed by the user since 2026-12-17.
- ✅ O-4: D-12.
- ✅ O-5: D-13.
- ✅ O-6 (closed 2026-12-21): D-47, user chose option (b) of D-40 (no test on a Rovo-off site); README.md states only "verified with Rovo on, not tested with Rovo off".
- ✅ O-7 (closed 2026-12-20): Devpost registration is done, as the user said in chat. Owed by the user since 2026-12-15.
- ✅ O-8 (closed 2026-12-20): no warning shown in the console (Settings, Subscriptions, Payment methods); a Visa card was added and is linked to all 3 Forge App Hosting subscriptions (N-41). Owed by the user since 2026-12-17.
- ✅ O-9 (closed 2026-12-20): D-37, move the panel to `jira:issueContext` (#72). Owed by the user since 2026-12-17.

## Decisions
- D-1: rules pick candidates, Forge LLM judges. ADR: docs/adr/0001-two-stage-conflict-detection.md
- D-2: MCP runs as app, one project per call. ADR: docs/adr/0002-mcp-runs-as-app-within-one-project.md
- D-3: a decision belongs to one project.
- D-4: first line after `Decision:` is the decision, the rest the reason.
- D-5: comment edit updates the decision, delete keeps it.
- D-6: no capture from restricted comments or secured issues.
- D-7: check on create and on summary, description, label, component changes.
- D-8: "Not a conflict" hides that pair permanently.
- D-9: only a person supersedes.
- D-10: keyword matching is English only.
- D-11: in E0, development deploys run without asking; production asks each time.
- D-12: MCP endpoint is `/forge/<appId>`.
- D-13: MCP calls carry the caller account id, so D-2 permission check is possible.
- D-14: the MCP check with Rovo turned off moves to M5.
- D-15: keep F8 in the issue panel only, built last; real data by 2026-12-19, else remove its scopes before the link.
- D-16: drop F9 (Confluence), including Confluence capture in F1.
- D-17: new Forge app "decision-hook" in app/.
- D-18: in M2, development deploys run without asking.
- D-19: "Not a conflict" is kept for any decision of the project; anyone who can view the issue may click.
- D-20: the Rovo action reads Jira as the person asking.
- D-21: the panel form needs the right to comment (#26).
- D-22..D-48: recorded in `.work/notes.md`.

## Infrastructure
| Component | First needed by | Status |
|---|---|---|
| Forge CLI and dev site | R10.1 | ready |
| Forge app, Jira issue panel | R10.1 | built in spike/ (#5) and app/ (#22, moved to issueContext #72) |
| rovo:mcp tool, production environment | R10.2 | built in spike/ (#6) and app/ (#39-#41); verified on dev (#45) and vnj-ss (#66, N-55) |
| Jira issue events trigger | R10.3 | built in spike/ (#7); comment trigger in app/ (#22), create and update in app/ (#24) |
| Forge LLM | R10.4 | built in spike/ (#9) and app/ (#52, #81) |
| Teamwork Graph API | R10.5 | tried in spike/ (#10), dropped (D-38) |
| Confluence module, custom entities | R10.6 | built in spike/ (#8); Confluence dropped (D-16); entities in app/ (#22, #24, #25, #50) |
| Rovo agent and actions | R4.1 | agent, list-decisions (#23) and record-issue-decision (#43) in app/ |
| Second Atlassian site | R12.3 | ready: vnj-ss, production 2.3.0 installed via Sharing link (#66, N-54..N-59) |

## Out of scope
- Confluence: F9 and the optional capture in F1 (D-16).
- Licensing and Marketplace listing (spec §2.4, rule "Rules").
- "Sharing within organization" distribution (spec §2.4).
- Calling Rovo from the backend (spec §2.4).
- Forge Remote Agents / A2A (spec §1.3).
