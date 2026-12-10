---
name: asmo-learning-platform
description: Kiến trúc, quy ước và lộ trình nâng cấp ASMO Quest (app luyện tiếng Anh lớp 6 trong repo english-asmo-moon). Dùng mỗi khi sửa, thêm tính năng, sửa lỗi, sinh câu hỏi, đo năng lực, giao bài, mục tiêu, báo cáo phụ huynh, nhắc học, lịch học, huy hiệu, chứng chỉ hoặc animation cho app này, kể cả khi chỉ nói "app ASMO", "web học tiếng Anh của Moon", "giao bài", "điểm yếu của con", "báo cáo cho bố mẹ".
---

# ASMO Quest: nền tảng học cá nhân hoá

Skill này giữ cho mọi phiên Codex hay Claude Code nâng cấp app theo cùng một kiến trúc. Nó **bổ sung** cho `AGENTS.md`, `CONTRIBUTING.md`, `docs/PROJECT_STATUS.md`, không thay thế. Khi hai nơi khác nhau, quy định trong `AGENTS.md` thắng.

## Nguyên tắc cốt lõi

1. **Thuật toán làm việc lặp lại, AI chỉ làm việc cần ngôn ngữ.** Giao bài, chấm, tính năng lực, streak, huy hiệu viết bằng code thuần trong `src/core.js`. OpenAI chỉ dùng cho gợi ý, giải thích, nhận xét định kỳ, sinh câu hỏi và chấm bài viết.
2. **Đo công bằng.** Giữ riêng lần đầu, câu có gợi ý, ôn lại. Không kết luận năng lực khi một kỹ năng có ít hơn 5 câu đo lần đầu. XP không phải thang trình độ.
3. **Chi phí gần 0.** Ưu tiên dịch vụ miễn phí. OpenAI là khoản duy nhất được tốn tiền, có trần ngân sách. Không gọi API trả phí trong CI hay test.
4. **Dữ liệu của con thuộc về gia đình.** Không tự đưa tiến độ lên server. Đồng bộ server chỉ bật khi phụ huynh đồng ý rõ ràng và đã có xác thực thay cho cổng Sites. Không gửi tên thật hay toàn bộ lịch sử cho OpenAI.
5. **Không áp lực.** Khen nỗ lực, không xếp hạng, không hứa điểm hay huy chương, sai không bị trừ XP.
6. **Nguồn trung thực.** Câu từ PDF gia đình, câu AI soạn, câu bố mẹ duyệt đều ghi `source` đúng. Không gọi là đề chính thức khi chưa có bằng chứng.

## Hiện trạng repo (đối chiếu trước khi làm)

| Phần | File | Ghi chú |
| --- | --- | --- |
| Giao diện | `src/index.html`, `src/style.css`, `src/app.js`, `src/home.js`, `src/lesson.js` | JS thuần, không framework, không dependency |
| Logic học | `src/core.js` | `CATEGORIES` 4 nhóm, `chooseQuestions`, `recordAnswer`, `stats`, `currentStreak`, `validateBackup` |
| Server | `src/server.js` | Worker API `/api/status`, `/api/coach` (hint, explain, chat, generate), OpenAI Responses API |
| Dữ liệu câu | `src/bank.json` | 40 câu, trường `id, category, prompt, choices, answer, explanation, passage, source, level` |
| Bản build | `worker/index.js` | **Sinh tự động** bằng `node scripts/bundle.mjs`, không sửa tay |
| Lưu tiến độ | localStorage, `state.version = 1` | Xuất, nhập JSON qua `validateBackup` |
| Hình ảnh | `src/mascot/*.webp`, `src/medals/*.webp` | Ảnh tĩnh, bundle nhúng vào Worker |
| Kiểm tra | `tests/*.test.mjs` | `npm test`, `npm run build`, `npm run validate` |

**Cổng hosting.** Bản trong repo chạy trên ChatGPT Sites và dựa vào header `oai-authenticated-user-id`. Gia đình còn có một bản deploy trên Cloudflare Workers (`asmo-english.nangnv88.workers.dev`) có mật khẩu gia đình và email Resend, nhưng code của bản đó **chưa có trong repo này**. Trước mọi việc cần server (cron, database, Zalo, đăng nhập), hỏi người dùng bản nào là bản chính và đưa code đó vào repo trước. Không tự tạo, liên kết lại hay deploy hosting.

## Quy trình làm một tính năng

1. `git status`, tạo nhánh `claude/<chu-de>` hoặc `codex/<chu-de>` từ bản mới nhất.
2. Xác định giai đoạn của tính năng trong lộ trình dưới đây, đọc đúng file reference tương ứng.
3. Viết test trước cho logic chấm điểm, dữ liệu lưu, quyền truy cập, API.
4. Sửa file nguồn, chạy `node scripts/bundle.mjs` để sinh lại `worker/index.js`.
5. Chạy `npm test && npm run build && npm run validate`. Nếu đụng `src/bank.json`, chạy thêm `node .claude/skills/asmo-learning-platform/scripts/check-bank.mjs`.
6. Đổi cấu trúc localStorage thì tăng `version`, viết hàm chuyển dữ liệu cũ và test cho nó.
7. Cập nhật `docs/PROJECT_STATUS.md` đúng trạng thái thật, mở PR nêu hành vi người dùng thấy, file, kiểm tra đã chạy, giới hạn còn lại.

## Lộ trình nâng cấp

| Giai đoạn | Nội dung | Cần server? | Đọc |
| --- | --- | --- | --- |
| 1. Đo năng lực | Tag kỹ năng chi tiết cho câu, điểm năng lực từng kỹ năng, gap so với mục tiêu, dashboard phụ huynh | Không | `skill-taxonomy.md`, `mastery-and-planner.md`, `data-model.md` |
| 2. Mục tiêu và lộ trình | Nhiều mục tiêu (ASMO, kiểm tra HK, Cambridge, IELTS dài hạn), planner giao bài, lịch học trong app | Không | `mastery-and-planner.md`, `goals-and-calendar.md` |
| 3. Động lực | Luật huy hiệu JSON, chứng chỉ SVG, điểm gắn animation Rive | Không | `rewards-and-certificates.md`, `ux-kids-and-rive.md` |
| 4. Ngân hàng câu | Sinh câu theo kỹ năng thiếu, hàng chờ phụ huynh duyệt | Có (API sẵn có) | `ai-usage.md`, `item-authoring.md` |
| 5. Tự động và thông báo | Đăng nhập, đồng bộ, cron, báo cáo Zalo và email cho bố mẹ, nhắc con, lịch `.ics` | Có, qua cổng hosting | `architecture.md`, `notifications.md`, `data-model.md` |

Giai đoạn 1 đến 3 chạy hoàn toàn ở trình duyệt nên làm được ngay. Giai đoạn 5 chỉ bắt đầu khi người dùng đã chốt hosting và xác thực.

## Bảng tra reference

- `references/architecture.md`: kiến trúc hiện tại và đích, giới hạn gói miễn phí, cron một handler.
- `references/data-model.md`: localStorage v2, schema D1 đích (`schema.sql`), chuyển dữ liệu.
- `references/skill-taxonomy.md`: quy ước tag kỹ năng, danh sách khởi đầu. Bản máy đọc: `assets/skill-taxonomy.json`.
- `references/mastery-and-planner.md`: công thức điểm năng lực, gap, planner giao bài, ví dụ tính tay.
- `references/goals-and-calendar.md`: mục tiêu nhiều mốc, lịch học, feed `.ics`.
- `references/ai-usage.md`: model cho từng việc, ngân sách, prompt mẫu, giới hạn dữ liệu gửi đi.
- `references/item-authoring.md`: định dạng câu, quy tắc một đáp án đúng, hàng chờ duyệt.
- `references/notifications.md`: Zalo Bot, email, Web Push, mẫu tin báo cáo.
- `references/rewards-and-certificates.md`: XP, streak, luật huy hiệu, mẫu chứng chỉ.
- `references/ux-kids-and-rive.md`: quy tắc giao diện cho con, sự kiện animation để gắn Rive.

## Checklist trước khi bàn giao

- [ ] Test mới cho mọi logic điểm, dữ liệu, quyền truy cập đã thêm
- [ ] `worker/index.js` sinh lại từ nguồn, CI không báo khác biệt
- [ ] Không có key, tên thật, tiến độ thật của con trong code, test, log, PR
- [ ] Dữ liệu localStorage cũ vẫn đọc được
- [ ] Giao diện thử trên điện thoại và máy tính, dùng được bằng bàn phím, có trạng thái rỗng, đang tải, lỗi
- [ ] `docs/PROJECT_STATUS.md` ghi đúng cái đã xong và cái chưa
