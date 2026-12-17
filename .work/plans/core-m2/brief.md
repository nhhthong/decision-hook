# core-m2: brief

Goal: on the dev site, a team records a decision from Jira, and an issue that goes against it shows a warning on its issue panel. Due 2026-12-17 23:00 (milestone M2); written 14:30.

## Requirements (spec index: code, source, status)
| ID | Where in the source | Status |
|---|---|---|
| R11.1 | spec E1, manifest, custom entities, permissions, environments | ✅ |
| R1.1 | spec F1, capture from Decision: comment | ✅ |
| R1.2 | spec F1, "Record decision" button on issue | ✅ |
| R1.3 | spec F1, stored fields and active/superseded | ✅ |
| R2.1 | spec F2, rule check on issue create and update | ✅ |
| R2.2 | spec F2, conflict shown on issue panel | ✅ |
| R2.3 | spec F2, "Not a conflict" button | ✅ |
| R2.4 | spec E3, ignore events the app caused | ✅ |
| R4.4 | milestone M2, deploy agent early for safety review | ✅ |
| R0.6 | spec §2.4, app.rovo metadata required | ✅ |
| R0.8 | spec §2.4, all scopes final before the install link | ✅ |
| R0.10 | spec §2.4, function time limits | ✅ |
| R0.11 | spec §2.4 risks, main flow works without Rovo | ✅ |
| R0.12 | rule "Rules", no payment entry, ask before consent or admin steps | ✅ |

R0.* are constraints on every ticket, not work of their own.

## Features in the source (docs/resources/spec.md)
| # | Feature | Description | Level |
|---|---|---|---|
| F1 | Ghi quyết định | Bắt quyết định từ comment Jira có tiền tố `Decision:`, nút "Record decision" trên issue, và (tùy chọn) mục quyết định trên trang Confluence. Lưu: nội dung, lý do, người quyết, ngày, issue liên quan, label/component, trạng thái (active/superseded). | Lõi |
| F2 | Cảnh báo xung đột | Khi issue được tạo hoặc sửa, so với quyết định đang active bằng quy tắc (label, component, từ khóa). Hiện cảnh báo trên issue panel, kèm nút "Not a conflict" để học phản hồi. | Lõi |
| F3 | Trang tổng quan dự án | Project page liệt kê quyết định, xung đột đang mở, lịch sử thay thế quyết định. | Lõi |
| F4 | Rovo agent | Trả lời "vì sao đã quyết định X", "quyết định nào liên quan tới issue này", ghi quyết định mới qua chat. | Lõi (Design + Innovation, bonus Agents dự phòng) |

## Decisions and notes that bind (.work/notes.md)
- D-16 | decision | E7,O-2,R9.1 | Drop Confluence (F9), including the optional Confluence capture in F1: extra work and scopes, and a two-product link makes judges install on both. Rejected: keep F9 as an optional layer.
- Also read GLOSSARY.md, docs/adr/0001, docs/adr/0002.
- D-11 covers E0 only. From this epic on, workflow.md makes every deploy, development included, stop and ask the user.
- The user runs any step needing their account, consent or admin approval (registering an app, installing, accepting scopes).

## Code map
- No production app exists. No test runner, no CI.
- spike/ is throwaway but proven (SPIKE.md): spike/manifest.yml (trigger with ignoreSelf and expression, rovo:mcp, action, jira:issuePanel UI Kit, custom entity + index, app.rovo, nodejs26.x), spike/src/trigger.js, resolvers/index.js (@forge/kvs entity), frontend/index.jsx.
- Issue-updated event: ran 0.8 to 2.4 s after the edit; changelog.items[].field names what changed. Comment events were never tried.
- CLI: npx -y -p node@24 -p @forge/cli@16.2.0 -c 'forge <cmd>'. Dev site has Jira, Confluence, Rovo Chat.
- CLAUDE.md: follow the forge create layout, keep module handlers apart from domain logic, simplicity first.

## Constraints
- Vertical slices: each ticket cuts a narrow complete path through every layer and is demoable or verifiable alone; fits one session; prefactoring first; tests belong to the ticket they prove; small chores of one kind fold into one ticket; riskiest unknown first; infrastructure arrives with the first ticket that needs it.
- Types: feature, task, bug, spike. PR size cap: none.

## Infrastructure
| Component | First needed by | Status |
|---|---|---|
| Forge CLI and dev site | R10.1 | ready |
| Forge app, Jira issue panel | R10.1 | built in spike/ (#5) |
| rovo:mcp tool, production environment | R10.2 | built in spike/ (#6); admin enables tools per installation |
| Jira issue events trigger | R10.3 | built in spike/ (#7) |
| Forge LLM | R10.4 | built in spike/ (#9) |
| Teamwork Graph API | R10.5 | tried in spike/ (#10) |
| Confluence module, custom entities | R10.6 | built in spike/ (#8) |
| Rovo agent and actions | R4.1 | not started |
| Second Atlassian site | R12.3 | not started; user prepares it |

