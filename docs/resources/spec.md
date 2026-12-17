# Decision Hook: Codegeist 2026

Cập nhật: 17/12/2026 (thay bản 15/12). Giờ trong tài liệu là giờ Việt Nam (UTC+7), trừ khi ghi khác.
Ký hiệu: **[Đã kiểm chứng]** = đọc trực tiếp từ nguồn có link. **[Suy luận]** = kết luận của tôi, cần kiểm tra lại. **[Chưa chắc]** = nguồn mâu thuẫn hoặc chưa có nguồn.

---

## 1. Codegeist 2026: Atlassian Hackathon

Nguồn đọc trực tiếp ngày 15/12/2026: [trang chính](https://codegeist2026.devpost.com/), [Rules](https://codegeist2026.devpost.com/rules), [Resources](https://codegeist2026.devpost.com/resources), [Updates](https://codegeist2026.devpost.com/updates).

### 1.1 Tổng quan cuộc thi [Đã kiểm chứng]

- **Tên:** Codegeist 2026: Build with context. Ship with confidence. Hackathon thường niên của Atlassian cho app xây trên Forge.
- **Nhà tổ chức:** Atlassian Pty Ltd (sponsor), Devpost (quản lý). Thi online.
- **Chủ đề:** Teamwork Graph nối mục tiêu, công việc, con người, quyết định và kết quả. Xây app Forge dùng ngữ cảnh này để đội ship tự tin hơn: đưa kiến thức ra đúng lúc, nối công việc giữa các nhóm, biến dữ liệu tổ chức thành quyết định.
- **Yêu cầu kỹ thuật:** app xây trên Forge và tích hợp ít nhất một trong Jira, Confluence, Jira Service Management, Bitbucket, Teamwork Graph, Rovo.
- **Hạng mục (chọn 1):** Apps for Software Teams, Apps for Business Teams, Apps for Specialized Industries.
- **App mới hay cũ:** app mới không được publish trước 27/10/2026. App cũ phải được cập nhật hoặc xây lại trên Forge sau ngày đó, có manifest Forge và ít nhất 1 module Forge.
- **Ngôn ngữ:** tiếng Anh (hoặc bản dịch tiếng Anh cho video, mô tả, hướng dẫn test).
- **Đội:** không giới hạn số người, cử 1 người đại diện. Được nộp nhiều bài nếu mỗi bài khác biệt rõ.
- **Điều kiện người dự thi:** đủ tuổi thành niên tại nơi cư trú. Việt Nam không nằm trong danh sách loại trừ (danh sách gồm Belarus, Brazil, Crimea, Cuba, Iran, Triều Tiên, Myanmar, Quebec, Nga, Sudan, Syria).

**Mốc thời gian**

| Mốc | Giờ Pacific (theo Rules) | Giờ Việt Nam |
|---|---|---|
| Mở đăng ký và nộp bài | 27/10/2026 09:00 PT | 28/10/2026 00:00 |
| **Hạn nộp bài** | **22/12/2026 12:00 PT** | **23/12/2026 03:00** |
| Chấm bài | 05/01/2027 13:00 đến 03/02/2027 17:00 PT | 06/01/2027 04:00 đến 04/02/2027 08:00 |
| Công bố giải (dự kiến) | khoảng 15/02/2027 09:00 PT | khoảng 16/02/2027 00:00 |

**Hồ sơ nộp bài**
1. Link cài đặt cho giám khảo, tạo theo hướng dẫn "Start sharing your app" của Atlassian ([Distribute your apps](https://developer.atlassian.com/platform/forge/distribute-your-apps/)), kèm hướng dẫn cài và cấu hình chi tiết.
2. Video demo dưới 5 phút, public trên YouTube, cho thấy app chạy thật trong sản phẩm Atlassian. Không dùng nhạc hoặc thương hiệu bên thứ ba không có giấy phép.
3. Mô tả tính năng bằng chữ.
4. Giải thích app đáp ứng yêu cầu công nghệ chính thế nào.
5. Chọn 1 hạng mục và các giải bonus muốn tranh, kèm phần trình bày cho từng bonus.
6. Điền đủ form nộp bài trên Devpost trước hạn.

### 1.2 Danh sách giải thưởng [Đã kiểm chứng]

Tổng giải khoảng $120.000.

| Giải | Giá trị | Số lượng |
|---|---|---|
| Giải nhất | $15.000 + 2 vé Team 2027 (AMER, không gồm đi lại) + lên blog Atlassian + quà Atlassian Williams Racing có chữ ký | 3 (1 mỗi hạng mục) |
| Giải nhì | $8.000 + cơ hội lên blog Atlassian | 3 (1 mỗi hạng mục) |
| Giải ba | $5.000 + cơ hội lên blog Atlassian | 3 (1 mỗi hạng mục) |
| Best Agents (Rovo/Assignable) | $1.500 | 6 |
| Best app with Atlassian MCP | $1.500 | 6 |
| Best apps with Teamwork Graph integration | $1.500 | 6 |
| Best Marketplace published app | $1.500 | 6 |
| Participation Prize | bộ quà Atlassian Developer | 300, ai đến trước, tối đa 4 mỗi bài |

**Điều kiện bonus**
- **Agents:** dùng module `rovo:agent`, `rovo:agentConnector`, hoặc `rovo:skill` và `rovo:action` dùng lại được cho agent khác.
- **MCP:** app Forge mở MCP server qua module `rovo:mcp`.
- **Teamwork Graph:** đẩy dữ liệu vào graph và/hoặc đọc dữ liệu qua Teamwork Graph API.
- **Marketplace:** app đã publish hoặc đã gửi duyệt listing, nộp kèm link listing hoặc ticket duyệt. Update khuyên gửi listing sớm. Lưu ý: app đã gửi duyệt Marketplace hoặc có license thì không chia sẻ bằng link cài đặt được.

**Giới hạn:** mỗi bài thắng tối đa 1 giải chính và 1 giải bonus. Mỗi người chỉ nhận 1 Participation Prize.

### 1.3 Resource được cung cấp [Đã kiểm chứng]

- **Codegeist dev site miễn phí:** site dựng sẵn có Jira, Confluence, Jira Service Management, Rovo Enterprise, Studio và dữ liệu demo. Dùng được 90 ngày. Mỗi tài khoản chỉ có 1 site hoạt động. Tạo bằng `forge site provision` sau khi `forge login`. Cài app lên site bằng `forge install --demo-site`.
- **Yêu cầu máy:** Node.js 20 trở lên, Forge CLI (`npm install -g @forge/cli`), API token Atlassian.
- **Giấy phép:** Rules ghi người dự thi được dùng công cụ dev của Atlassian và giấy phép Atlassian Cloud Developer miễn phí cho Forge.
- **Không có credit Forge LLM.** Forge LLM là tùy chọn, chỉ tính phí khi code gọi API LLM.
- **Tài liệu và app mẫu:** Getting Started with Forge, Tutorials and Guides, app mẫu cho Jira, JSM, Confluence, Bitbucket, Compass, Rovo (link trên trang [Resources](https://codegeist2026.devpost.com/resources)).
- **Video:** buổi build session về AI workflow với Forge và Rovo, buổi Forge Remote Agents ngày 04/12 (nối agent chạy ngoài vào Jira qua giao thức A2A; Decision Hook không cần), video Getting Started, kênh YouTube Atlassian Developer.
- **Hỗ trợ:** Atlassian Developer Community (tag `codegeist-2026`), forum cuộc thi trên Devpost, Discord của Devpost.
- **Mẹo video (Update):** upload sớm; quay app thật trong sản phẩm Atlassian; nói rõ làm gì, cho ai, vì sao quan trọng; chỉ rõ cách dùng Forge và tính năng bonus.

### 1.4 Tiêu chí chấm bài [Đã kiểm chứng]

**Vòng 1 (đạt/không đạt):** app hợp lý với chủ đề và dùng hợp lý API/SDK bắt buộc.

**Vòng 2:** 5 tiêu chí, mỗi tiêu chí 20%:

| Thứ tự | Tiêu chí | Giám khảo hỏi |
|---|---|---|
| 1 | Technological Implementation | App có chạy thật, không tầm thường, không phải lớp vỏ mỏng hay một luồng demo cứng? |
| 2 | Design | Có phải trải nghiệm sản phẩm trọn vẹn, mạch lạc, không chỉ là proof of concept? |
| 3 | Potential Impact | Có lập luận thuyết phục, cụ thể về một vấn đề thật cho người dùng thật? |
| 4 | Innovation/Idea | Ý tưởng sáng tạo, mới tới đâu, khác gì ý tưởng đã có? |
| 5 | Presentation | Video có cho thấy app chạy từ đầu đến cuối, pitch có nêu vấn đề, đối tượng, tầm quan trọng? |

**Phá hòa:** so điểm theo đúng thứ tự trên (Technological Implementation trước), hòa hết thì giám khảo bỏ phiếu.

---

## 2. Dự án Decision Hook

### 2.1 Tổng quan dự án

**Một câu:** Decision Hook ghi lại các quyết định của đội ngay nơi chúng được đưa ra (comment Jira, trang Confluence, chat với Rovo), rồi cảnh báo khi một ticket mới hoặc một đoạn code từ coding agent đi ngược quyết định cũ.

**Vấn đề**
- Quyết định bị thất lạc trong comment, Slack, cuộc họp. Người sau không biết vì sao đã chọn X, nên lặp lại tranh luận hoặc làm ngược. Bằng chứng: thảo luận trên Atlassian Community (thread 3195082, khoảng 20 comment); khảo sát State of Teams 2025 của Atlassian nói người lao động dành khoảng 25% thời gian để tìm thông tin. [Đã kiểm chứng khi nghiên cứu ngày 15/12]
- Coding agent (Claude Code, Cursor, Rovo Dev) viết code mà không biết các quyết định kiến trúc đã chốt. [Suy luận]

**Khoảng trống trên Marketplace** [Đã kiểm chứng ngày 15/12]
- Decision Register for Jira (2 lượt cài), Simple Decision Log (4 lượt cài), Decision Log for Confluence: đều ghi tay, không có AI, không cảnh báo xung đột.
- Agent "Decision Director" của Atlassian chỉ đánh giá một tài liệu quyết định, không theo dõi hay cảnh báo.
- Chưa thấy app nào vừa tự bắt quyết định, vừa cảnh báo xung đột, vừa đưa quyết định tới coding agent qua MCP. [Suy luận từ tìm kiếm]

**Người dùng mục tiêu:** đội phần mềm dùng Jira (tech lead, PM, kỹ sư) và coding agent của họ.

**Hạng mục:** Apps for Software Teams. **Bonus:** đăng ký cả Best app with Atlassian MCP (nhấn mạnh) và Best Agents (app có `rovo:agent`). Mỗi bài chỉ thắng 1 bonus.

### 2.2 Các tính năng cốt lõi

| # | Tính năng | Mô tả | Mức |
|---|---|---|---|
| F1 | Ghi quyết định | Bắt quyết định từ comment Jira có tiền tố `Decision:`, nút "Record decision" trên issue, và (tùy chọn) mục quyết định trên trang Confluence. Lưu: nội dung, lý do, người quyết, ngày, issue liên quan, label/component, trạng thái (active/superseded). | Lõi |
| F2 | Cảnh báo xung đột | Khi issue được tạo hoặc sửa, so với quyết định đang active bằng quy tắc (label, component, từ khóa). Hiện cảnh báo trên issue panel, kèm nút "Not a conflict" để học phản hồi. | Lõi |
| F3 | Trang tổng quan dự án | Project page liệt kê quyết định, xung đột đang mở, lịch sử thay thế quyết định. | Lõi |
| F4 | Rovo agent | Trả lời "vì sao đã quyết định X", "quyết định nào liên quan tới issue này", ghi quyết định mới qua chat. | Lõi (Design + Innovation, bonus Agents dự phòng) |
| F5 | MCP cho coding agent | 3 tool `rovo:mcp`: `get_decisions_for`, `check_against_decisions`, `record_decision`. Kèm hướng dẫn kết nối Claude Code. | Lõi (bonus MCP) |
| F6 | Dữ liệu demo | Nút tạo và xóa dữ liệu demo (nhãn `dh-demo`), chạy lặp lại không lỗi. | Lõi |
| F7 | Lớp Forge LLM | Dùng LLM chấm lại 3 ứng viên xung đột hàng đầu theo ngữ nghĩa, có công tắc; tắt thì chạy bằng quy tắc. Dùng Forge LLM vì phát hiện xung đột chạy ở backend (sự kiện Jira, MCP), mà Rovo không gọi được từ backend. Manifest: module `llm`, key `main-llm`, model `claude`. | **Đã chốt bật (17/12)** |
| F8 | Lớp Teamwork Graph | Đọc ngữ cảnh liên quan (người, PR, trang) từ Teamwork Graph để làm giàu cảnh báo. Thiếu thì app vẫn chạy. | Tùy chọn, chờ spike |
| F9 | Confluence | Bắt quyết định từ trang Confluence và hiện quyết định trong Confluence. | Tùy chọn, chờ spike |

### 2.3 Epic chính của dự án

| Epic | Nội dung | Phụ thuộc |
|---|---|---|
| E0. Spike rủi ro | Thử 1 link cài lên Jira + Confluence với dữ liệu dùng chung; gọi `rovo:mcp` từ Claude Code trên bản production; thử cài trên site thứ hai; thử scope Teamwork Graph khi không phải org admin. | Dev site đã có (17/12) |
| E1. Nền tảng app | Manifest, khai báo `app.rovo`, mô hình dữ liệu (custom entities), quyền, môi trường production. | E0 |
| E2. Ghi quyết định | F1, gồm trigger comment, modal "Record decision", (tùy chọn) Confluence. | E1 |
| E3. Phát hiện xung đột | F2 bằng quy tắc, bỏ qua sự kiện do chính app tạo, phản hồi "Not a conflict". | E2 |
| E4. Giao diện | F3 và issue panel bằng UI Kit, trạng thái rỗng, lỗi, tải. | E2, E3 |
| E5. Rovo agent | F4: prompt, action, kiểm thử an toàn của Rovo. Deploy sớm. | E2 |
| E6. MCP | F5: 3 tool, chạy bằng quyền app, `skill.md`, hướng dẫn kết nối Claude Code. | E2, E3 |
| E7. Lớp tùy chọn | F7 Forge LLM (đã chốt), F8 Teamwork Graph, F9 Confluence, mỗi lớp có công tắc và fallback. | E3, kết quả E0 |
| E8. Dữ liệu demo và độ tin cậy | F6, kiểm thử idempotent, giới hạn thời gian chạy. | E2 |
| E9. Bàn giao và nộp bài | Bản production cuối, link Sharing, test trên site thứ hai, README tiếng Anh, kịch bản video, bài viết bonus MCP và Agents, khóa bản production. | Tất cả |

### 2.4 Những thông tin khác

**Môi trường:** Codegeist dev site https://one-atlas-hlkp.atlassian.net (tạo 17/12, dùng 90 ngày). Jira, Confluence, Rovo Chat đã kiểm tra chạy được.

**Kiến trúc tóm tắt** [Suy luận, theo thiết kế đề xuất]
- Lưu trữ: Forge custom entities (bảng quyết định, bảng xung đột, phản hồi).
- Sự kiện: `avi:jira:commented:issue`, `avi:jira:created:issue`, `avi:jira:updated:issue`.
- Giao diện: `jira:issuePanel`, `jira:projectPage`, `jira:issueAction`; tùy chọn module Confluence.
- AI: `rovo:agent` + `rovo:action`; `rovo:mcp`; Forge LLM (module `llm`).

**Giới hạn nền tảng cần nhớ**
- Môi trường dev hết hạn 90 ngày sau lần deploy cuối, staging 180 ngày, production không hết hạn; áp dụng từ 01/02/2027, giữa đợt chấm. **Link nộp phải từ production.** [Đã kiểm chứng: [Deployment time-to-live](https://developer.atlassian.com/platform/forge/deployment-time-to-live/)]
- Link chia sẻ chỉ tạo sau khi deploy production và đặt Distribution. Chọn **Sharing**, không chọn "Sharing within organization" (chặn người ngoài tổ chức, tức giám khảo). Người cài phải là admin site. Tạo link mới làm hỏng link cũ, không hoàn tác được; ai đã cài vẫn dùng tiếp. [Đã kiểm chứng ngày 17/12: [Distribute your apps](https://developer.atlassian.com/platform/forge/distribute-your-apps/)]
- Link chọn nhiều sản phẩm (Jira + Confluence) thì người dùng phải cài lên tất cả. [Đã kiểm chứng ngày 17/12, cùng nguồn]
- Bản mới đổi scope thì cần admin duyệt; trước khi duyệt, app chạy với quyền cũ. Phải chốt đủ scope trước khi tạo link. [Đã kiểm chứng ngày 17/12, cùng nguồn]
- App có license trong manifest, hoặc đã gửi duyệt Marketplace, không chia sẻ bằng link được. [Đã kiểm chứng ngày 17/12, cùng nguồn]
- Thêm module `llm` vào manifest tạo major version mới, nên phải thêm trước khi tạo link. [Đã kiểm chứng ngày 17/12: [LLM module](https://developer.atlassian.com/platform/forge/manifest-reference/modules/llm/)]
- Không có cách gọi Rovo từ backend; chỉ mở được Rovo chat từ giao diện. [Đã kiểm chứng ở [thread 99784](https://community.developer.atlassian.com/t/calling-rovo-from-a-forge-app/99784), người trả lời không phải nhân viên Atlassian]
- `rovo:mcp` là Preview: 1 module mỗi app, tối đa 50 tool, admin phải bật tool trong Connected apps, xác thực OAuth 2.1. Gọi bằng quyền user từ client ngoài có lỗi đã biết khi user chưa có consent, cách tránh là chạy bằng quyền app. [Đã kiểm chứng trên tài liệu Forge ngày 15/12]
- Metadata `app.rovo` bắt buộc từ 05/01/2027. [Đã kiểm chứng ngày 15/12]
- Teamwork Graph API cho Forge là Preview: chỉ chạy bằng quyền user, chỉ query persisted/curated, khoảng 25 dòng mỗi trang, thiếu scope thì trả rỗng không báo lỗi, cài app có scope này cần org admin. [Đã kiểm chứng ngày 15/12]
- Action/web trigger tối đa khoảng 55 giây; sự kiện async tối đa 900 giây. [Theo báo cáo subagent, chưa tự đọc lại]

**Chi phí và billing Forge** [Đã kiểm chứng ngày 17/12: [Forge LLMs pricing](https://developer.atlassian.com/platform/forge/runtime-reference/forge-llms-api-pricing/), [Forge platform pricing](https://developer.atlassian.com/platform/forge/forge-platform-pricing/), [Billing for developer spaces](https://developer.atlassian.com/platform/forge/developer-space/billing-for-developer-spaces/)]
- Forge LLM không có hạn mức miễn phí; tính vào hóa đơn Forge hằng tháng của developer. Hóa đơn tạo ngày 1 mỗi tháng, tự trừ thẻ.
- Giá Haiku 4.5: $1/1 triệu token đầu vào, $5/1 triệu token đầu ra. Bản 15/12 ước $0,001/lần theo giá Haiku 5.5 ($0,50/$2,50); với Haiku 4.5 có thể gấp đôi, vẫn rất nhỏ. [Suy luận]
- Phương thức thanh toán: thẻ tín dụng, thẻ ghi nợ, PayPal hoặc ACH tùy khu vực. Thêm tại Developer Space > Settings > Go to Billing Console > Payment methods.
- Vượt mức miễn phí mà không có phương thức thanh toán: 14 ngày gia hạn, sau đó áp dụng chặn cho các app trong space.
- Tài liệu không nhắc tới việc giữ tiền hay trừ thử khi thêm thẻ. [Chưa chắc]

**Rủi ro và điểm chưa chắc**

| Rủi ro | Mức | Cách xử lý |
|---|---|---|
| Link nộp từ dev, hết hạn giữa đợt chấm | Chặn bài | Chỉ nộp link production, không deploy lại sau khi nộp. |
| Tạo link mới làm hỏng link cũ | Chặn bài | Tạo link 1 lần cuối, test trên site thứ hai. |
| Chọn nhầm "Sharing within organization" | Chặn bài | Chọn Sharing; test link từ tài khoản ngoài tổ chức. |
| Thiếu phương thức thanh toán trước 1/1/2027 làm tắt Forge App Hosting | [Chưa chắc], có thể chặn bài | Một người dự thi báo trên [forum](https://community.developer.atlassian.com/t/forge-app-hosting-shows-payment-method-needed-before-jan-1-2027-at-usd-0-00-will-my-apps-be-deactivated/104441), Atlassian chưa trả lời. Xem billing trong developer console; thêm phương thức thanh toán (cũng cần cho Forge LLM). |
| Đổi scope sau khi giám khảo cài | Cao | Chốt đủ scope (gồm `llm`) trước khi tạo link. |
| Scope Teamwork Graph bắt buộc org admin cho cả app | Cao | Spike E0. Nếu giám khảo không phải org admin thì bỏ F8. |
| Link Jira + Confluence bắt giám khảo cài 2 nơi | Trung bình | Cân nhắc bỏ F9 nếu không thật cần. |
| MCP có cần Rovo trên site không | [Chưa chắc] | Một nhân viên Atlassian (thread 102929) nói không cần, tutorial hello-world nói cần bật Rovo. Luồng chính phải chạy khi không có Rovo. |
| Đường dẫn MCP endpoint | [Chưa chắc] | Tài liệu ghi `/forge/<appId>`, RFC-134 ghi `/forge/v1/{appId}`. Thử cả hai ở E0. |
| MCP thất bại | Trung bình | Hết 18/12 vẫn kẹt thì bỏ phần trình bày MCP, dồn cho bonus Agents (F4). |
| Site giám khảo có Rovo và Forge LLM | [Chưa chắc] | [Thread 103823](https://community.developer.atlassian.com/t/codegeist-2026-will-judges-test-sites-have-rovo-enabled-and-is-the-forge-llm-module-available-on-them/103823) nói có, không thấy huy hiệu nhân viên Atlassian. Quay video cảnh LLM chạy. |
| Rovo agent bị kiểm duyệt an toàn chậm | Trung bình | Deploy agent sớm. |
| Chủ đề cuộc thi nhấn mạnh Teamwork Graph | [Suy luận] | Decision Hook vẫn là "đưa kiến thức ra đúng lúc". F8 giúp khớp chủ đề hơn nếu spike qua. |

**Quyết định**
1. Forge LLM (F7): **đã chốt bật ngày 17/12.** Thêm phương thức thanh toán trước khi thử lớp LLM (19/12); thêm module `llm` trước khi tạo link (20/12).
2. Có giữ Teamwork Graph (F8) sau spike E0 không. **Còn mở.**
3. Có giữ Confluence (F9) sau spike E0 không. **Còn mở.**

**Kịch bản demo (dưới 5 phút)** [Đề xuất]
1. Vấn đề, 30 giây: quyết định bị lạc, coding agent làm ngược.
2. Ghi quyết định từ comment Jira, 45 giây.
3. Tạo ticket ngược quyết định, cảnh báo hiện trên issue panel (có LLM chấm lại), 60 giây.
4. Hỏi Rovo agent "vì sao", 45 giây.
5. Claude Code gọi MCP `check_against_decisions` trước khi viết code, 60 giây (bonus MCP).
6. Tác động và kết, 30 giây.

---

## 3. Những việc người dùng tự thao tác (còn lại)

Đã xong 17/12: tạo API token; cài Node.js, Forge CLI, `forge login`; `forge site provision`; chốt bật Forge LLM.

| # | Việc | Khi nào | Vì sao phải là bạn |
|---|---|---|---|
| 1 | Đăng ký tham gia trên Devpost (nếu chưa; chưa xác nhận) | Ngay | Đồng ý luật cuộc thi |
| 2 | Với quyền admin site: bật tool MCP trong Connected apps; chấp nhận OAuth khi nối Claude Code | Spike E0 (ngay) và khi test | Cấp quyền |
| 3 | Thêm phương thức thanh toán (Developer Space > Settings > Billing Console > Payment methods); xem có cảnh báo hạn 1/1/2027 không | Trước 19/12 | Chi tiền |
| 4 | Chấp nhận scope khi cài app (Teamwork Graph cần org admin) | Mỗi lần cài | Cấp quyền |
| 5 | Chuẩn bị một site Atlassian thứ hai để test link cài đặt | Trước 20/12 | Tạo site/tài khoản mới |
| 6 | Distribution > Edit > chọn **Sharing**, tạo link cài đặt 1 lần | 20/12 | Thao tác trên tài khoản developer |
| 7 | Duyệt README, mô tả Devpost, bài viết bonus, kịch bản video | 21/12 | Duyệt nội dung |
| 8 | Quay hoặc duyệt video, upload YouTube ở chế độ public | 22/12 | Đăng công khai |
| 9 | Điền và bấm nộp form Devpost (Software Teams, bonus MCP + Agents) | Trước 20:00 22/12 | Cam kết tác quyền và nộp bài |
| 10 | Không deploy lại production sau khi nộp cho đến khi có kết quả | Sau 22/12 | Giữ link chấm ổn định |
