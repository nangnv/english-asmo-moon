# Kiến trúc

## Hiện tại

```
Trình duyệt (src/app.js, home.js, lesson.js)
   │  state trong localStorage (version 1), xuất/nhập JSON
   │
   └─► Worker (src/server.js, bundle thành worker/index.js)
         ├─ GET  /            trả HTML đã nhúng CSS, JS, bank, ảnh
         ├─ GET  /api/status  OpenAI đã cấu hình chưa
         └─ POST /api/coach   hint | explain | chat | generate → OpenAI Responses API
```

Hosting trong repo: ChatGPT Sites, cổng riêng tư chạy trước app, API tin header `oai-authenticated-user-id`. Header này **chỉ đáng tin sau cổng Sites**. Chuyển sang host khác thì phải có xác thực riêng kiểm tra phía server.

## Đích (sau khi người dùng chốt hosting)

Đề xuất Cloudflare Workers vì `scripts/bundle.mjs` đã sinh được Worker độc lập và gia đình đã có bản chạy ở `asmo-english.nangnv88.workers.dev`.

```
Trình duyệt (PWA) ──► Worker
                       ├─ /api/coach         (giữ nguyên)
                       ├─ /api/auth/*        xác thực mới (mật khẩu gia đình hoặc Google), vai trò con / phụ huynh
                       ├─ /api/sync          đồng bộ tiến độ, chỉ khi phụ huynh bật
                       ├─ /api/parent/*      dashboard, duyệt câu AI, cài mục tiêu
                       ├─ /api/zalo/webhook  lưu chat_id của bố, mẹ
                       ├─ /calendar/<token>.ics
                       └─ scheduled()        một handler cron, rẽ nhánh theo giờ Việt Nam
                       D1: dữ liệu (schema.sql)
                       Secrets: OPENAI_API_KEY, ZALO_BOT_TOKEN, ZALO_WEBHOOK_SECRET,
                                RESEND_API_KEY, VAPID_PRIVATE_KEY, FAMILY_SESSION_SECRET
```

## Cron: một handler, nhiều việc

Gói Free giới hạn 5 Cron Trigger cho cả tài khoản. Dùng **một** trigger chạy mỗi giờ (`0 * * * *`), trong `scheduled()` đổi giờ UTC sang Asia/Ho_Chi_Minh rồi rẽ nhánh:

| Giờ VN | Việc | Chống chạy trùng |
| --- | --- | --- |
| 19:00 | Nhắc con nếu hôm nay chưa học | `notify_log` theo (ngày, loại, người nhận) |
| 21:00 | Lập kế hoạch ngày mai, gửi báo cáo ngày cho bố mẹ | như trên |
| Chủ nhật 20:00 | Báo cáo tuần có nhận xét AI, xếp hàng sinh câu cho kỹ năng thiếu câu | như trên |

Cron viết theo UTC. 19:00 VN là 12:00 UTC. Mọi ngày dùng `dayKey()` trong `src/core.js`.

## Giới hạn gói miễn phí cần tôn trọng

- Workers Free: 100.000 request mỗi ngày, 10 ms CPU mỗi request (thời gian chờ `fetch` OpenAI không tính CPU), 50 subrequest mỗi request.
- D1 Free: 500 MB mỗi database, hạn mức đọc và ghi dòng theo ngày, vượt thì truy vấn lỗi tới 00:00 UTC. Truy vấn phải có index, không quét cả bảng, gom ghi theo phiên học.
- Kiểm tra lại số liệu trên trang Cloudflare trước khi thiết kế thứ gì sát giới hạn.

## Điều không làm

- Không deploy, không đổi quyền truy cập, không tạo dịch vụ trả phí khi chưa được người dùng cho phép trong chính việc đó.
- Không gỡ cổng Sites trước khi xác thực thay thế đã chạy và có test.
- Không dùng thư viện Zalo không chính thức đăng nhập bằng cookie.
