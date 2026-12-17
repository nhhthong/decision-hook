# Decision Hook: Milestone Codegeist 2026

Cập nhật: 17/12/2026 (thay bản 15/12). Giờ Việt Nam (UTC+7).
Hạn nộp chính thức: **03:00 ngày 23/12/2026** (12:00 22/12 PT). Mốc chốt nội bộ: **20:00 ngày 22/12/2026**, để dư 7 giờ cho sự cố.
Agent làm 24/7, nên điểm nghẽn là các bước **[CHỜ BẠN]**. Mỗi mốc chỉ bắt đầu khi bước chờ bạn trước nó xong.
Chi tiết tính năng (F1 đến F9) và epic (E0 đến E9): xem file Decision Hook Spec 17-12-2026 cùng thư mục.

## Đã xong (17/12)
- Tạo API token, cài Forge CLI, `forge login`.
- `forge site provision`: dev site https://one-atlas-hlkp.atlassian.net. Đã kiểm tra Jira, Confluence (/wiki), Rovo Chat đều chạy.
- Chốt bật Forge LLM (F7). Chưa cần kích hoạt ngay.

## Tổng quan

| Mốc | Hạn | Nội dung | Chờ bạn |
|---|---|---|---|
| M0. Sẵn sàng | 15/12 23:00 | Khung app, hello-world | Xác nhận đăng ký Devpost |
| M1. Spike rủi ro | 16/12 12:00, **đang trễ, làm ngay 17/12** | E0 xong, chốt phạm vi | Có |
| M2. Lõi chạy được | 17/12 23:00 | E1, E2, E3 trên dev | Không |
| M3. AI và MCP | 18/12 23:00 | E5, E6 | Bật tool MCP, OAuth |
| M4. Lớp tùy chọn + UI | 19/12 23:00 | E4, E7, E8 | Thêm phương thức thanh toán |
| M5. Production + test ngoài | 20/12 23:00 | Deploy production, test site thứ hai | Có |
| M6. Đóng gói bài | 21/12 23:00 | README, video, bài viết bonus | Duyệt nội dung |
| M7. Nộp bài | 22/12 20:00 | Link cuối, YouTube, Devpost | Có |

## Chi tiết

### M0. Sẵn sàng
- [ ] **[CHỜ BẠN]** Đăng ký Codegeist trên Devpost (nếu chưa; chưa xác nhận đã làm).
- [ ] Agent: dựng repo, khung app Forge (`forge create`), manifest tối thiểu có `app.rovo`.
- **Xong khi:** app hello-world cài được lên dev site (`forge install --demo-site`).

### M1. Spike rủi ro (làm ngay 17/12)
- [ ] Agent: 1 app có module Jira + Confluence, thử dữ liệu dùng chung giữa 2 sản phẩm.
- [ ] Agent: 1 tool `rovo:mcp` chạy bằng quyền app, deploy production, thử endpoint MCP.
- [ ] **[CHỜ BẠN]** Bật tool MCP trong Connected apps (quyền admin site); chấp nhận OAuth khi nối Claude Code.
- [ ] Agent: thử 1 truy vấn Teamwork Graph; ghi lại scope cần và quyền cài.
- [ ] Agent: báo kết quả và đề xuất giữ/bỏ F8 (Teamwork Graph), F9 (Confluence).
- **Cách biết MCP thành công (4 bước theo thứ tự):** (1) deploy tool `rovo:mcp` lên production thành công; (2) bật được tool trong Connected apps; (3) Claude Code nối được qua OAuth, thử cả `/forge/<appId>` và `/forge/v1/{appId}`; (4) Claude Code gọi tool và nhận kết quả đúng. Thêm: kiểm tra MCP có chạy khi tắt Rovo không.
- **Xong khi:** có kết luận rõ cho 4 điểm: dữ liệu chung, MCP endpoint, MCP có cần Rovo, Teamwork Graph có cần org admin.
- **Nếu thất bại:** Confluence lỗi thì làm Jira trước. MCP: nếu hết 18/12 (M3) vẫn kẹt ở bước 2 đến 4 thì bỏ phần trình bày MCP, dồn video và bài viết cho bonus Agents. Nếu MCP chạy nhưng cần Rovo thì giữ, ghi rõ trong README.

### M2. Lõi chạy được (17/12, trước 23:00)
- [ ] E1: mô hình dữ liệu (custom entities), quyền, cấu hình môi trường.
- [ ] E2: bắt quyết định từ comment `Decision:` và nút "Record decision".
- [ ] E3: phát hiện xung đột bằng quy tắc, bỏ qua sự kiện do app tự tạo, nút "Not a conflict".
- [ ] E5 bước 1: deploy Rovo agent sớm để qua kiểm duyệt an toàn.
- **Xong khi:** tạo quyết định, tạo ticket ngược lại, thấy cảnh báo trên issue.

### M3. AI và MCP (18/12, trước 23:00)
- [ ] E5: Rovo agent trả lời "vì sao", "quyết định nào liên quan", ghi quyết định qua chat.
- [ ] E6: 3 tool MCP `get_decisions_for`, `check_against_decisions`, `record_decision`; `skill.md`; hướng dẫn nối Claude Code.
- [ ] **[CHỜ BẠN]** Chấp nhận OAuth lại nếu scope đổi.
- **Xong khi:** Claude Code gọi được cả 3 tool trên dev site.

### M4. Lớp tùy chọn và giao diện (19/12, trước 23:00)
- [ ] E4: project page, issue panel hoàn chỉnh (trạng thái rỗng, lỗi, tải).
- [ ] E7: thêm module `llm` vào manifest (key `main-llm`, model `claude`); thêm các lớp đã giữ sau M1, mỗi lớp có công tắc và fallback.
- [ ] **[CHỜ BẠN]** Thêm phương thức thanh toán trước khi thử lớp LLM: developer console > Developer Space > Settings > Go to Billing Console > Payment methods > Add payment method. Kiểm tra trạng thái lại ở Settings.
- [ ] E8: nút tạo/xóa dữ liệu demo, chạy lặp không lỗi.
- **Xong khi:** từ site trống, bấm seed và đi hết kịch bản demo không lỗi.

### M5. Production và test ngoài (20/12, trước 23:00)
- [ ] Agent: deploy production, không có khối licensing (có license thì không tạo được link chia sẻ).
- [ ] Agent: chốt đủ scope trước khi tạo link, gồm module `llm` (thêm `llm` tạo major version mới). Đổi scope sau khi giám khảo cài thì bản của họ vẫn chạy quyền cũ tới khi admin duyệt.
- [ ] **[CHỜ BẠN]** Developer console > app > Distribution > Edit: chọn **Sharing** (không chọn "Sharing within organization", vì chặn giám khảo ngoài tổ chức). Tạo link 1 lần; tạo lại sẽ hỏng link cũ, không hoàn tác được.
- [ ] **[CHỜ BẠN]** Chuẩn bị site thứ hai, cài bằng link đó (người cài phải là admin site); chấp nhận scope.
- [ ] Agent: chạy lại toàn bộ kịch bản demo trên site thứ hai, sửa lỗi (deploy production lại không đổi link).
- **Xong khi:** người ngoài cài bằng link và chạy được theo README.

### M6. Đóng gói bài (21/12, trước 23:00)
- [ ] Agent: README tiếng Anh (cài đặt, bật MCP, 4 bước test), mô tả Devpost, giải thích yêu cầu công nghệ, bài viết bonus MCP và bonus Agents.
- [ ] Agent: kịch bản video dưới 5 phút và bản quay thử; quay cảnh Forge LLM chạy.
- [ ] **[CHỜ BẠN]** Duyệt nội dung và kịch bản.
- **Xong khi:** mọi phần chữ của form Devpost đã sẵn để dán.

### M7. Nộp bài (22/12, trước 20:00)
- [ ] **[CHỜ BẠN]** Quay hoặc duyệt video cuối, upload YouTube ở chế độ public.
- [ ] **[CHỜ BẠN]** Điền form Devpost: hạng mục Software Teams, đăng ký cả 2 bonus MCP và Agents (mỗi bài thắng tối đa 1 bonus), link cài đặt, video, mô tả; bấm nộp.
- [ ] Agent: kiểm tra lại link cài đặt và video từ trình duyệt không đăng nhập.
- [ ] **Khóa production:** không deploy lại cho đến khi công bố giải (khoảng 16/02/2027).
- **Dự phòng:** nếu trễ, hạn cứng là 03:00 23/12.

### Trước 1/1/2027
- [ ] **[CHỜ BẠN]** Xem phần billing trong developer console có cảnh báo "cần phương thức thanh toán trước 1/1/2027" không. Một người dự thi báo trên forum: thiếu thì subscription Forge App Hosting bị tắt dù hóa đơn $0; Atlassian chưa trả lời. Đợt chấm là 6/1 đến 4/2/2027. Thêm phương thức thanh toán ở M4 sẽ xử lý luôn việc này.

## Quyết định
- **Đã chốt 17/12:** bật Forge LLM (F7).
- **Còn mở:** giữ Teamwork Graph và Confluence hay không (chốt sau M1). Lưu ý: link chọn cả Jira và Confluence thì giám khảo phải cài lên cả hai.
