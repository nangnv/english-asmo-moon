# Thông báo cho bố mẹ và nhắc con

Tất cả cần server và cron (giai đoạn 5, xem `architecture.md`). Ưu tiên kênh miễn phí.

## Kênh

| Người nhận | Kênh chính | Dự phòng | Ghi chú |
| --- | --- | --- | --- |
| Bố, mẹ | Zalo Bot Platform (bot.zapps.me) | Email qua Resend | Mỗi người nhắn bot một lần để hệ thống lấy `chat_id` |
| Con | Lịch `.ics` có báo thức | Web Push (PWA) | Web Push trên iPhone, iPad cần "Thêm vào Màn hình chính" (iOS 16.4 trở lên) |

Không dùng: thư viện Zalo không chính thức đăng nhập bằng cookie (dễ khoá tài khoản), ZNS của Zalo OA (tính phí theo tin).

## Zalo Bot

- Bot Token lấy ở trang quản lý bot, lưu secret `ZALO_BOT_TOKEN`. Không bao giờ in ra log.
- Webhook `/api/zalo/webhook` kiểm tra header bí mật (`X-Bot-Api-Secret-Token` bằng `ZALO_WEBHOOK_SECRET`) trước khi đọc nội dung.
- Ghép cặp: phụ huynh gửi bot một mã 6 số hiện trong góc phụ huynh, mã hết hạn sau 10 phút. Đúng mã thì lưu `chat_id` vào `recipients` với `role='parent'`. Người lạ nhắn bot không được lưu.
- Gửi tin: gọi API `sendMessage` theo tài liệu chính thức tại bot.zapps.me/docs. **Đọc tài liệu và xác minh endpoint, định dạng trước khi code**, không đoán. Mỗi tin tối đa 2000 ký tự.
- Kiểm tra điều khoản và phí của Zalo Bot khi tạo bot, ghi kết quả vào `docs/PROJECT_STATUS.md`.

## Email (Resend)

Dùng khi Zalo lỗi hoặc phụ huynh chọn email. Secret `RESEND_API_KEY`. Chỉ gửi tới địa chỉ phụ huynh đã nhập trong góc phụ huynh.

## Web Push

Khoá VAPID tạo một lần, khoá riêng lưu secret `VAPID_PRIVATE_KEY`. Subscription lưu trong `recipients` với `channel='webpush'`. Nội dung push không chứa điểm số. Thông báo kiểu: "Đến giờ học rồi, hôm nay chỉ 15 câu thôi."

## Mẫu tin

Báo cáo ngày (21:00, chỉ gửi khi con có học hoặc khi bỏ học 2 ngày liền):

```
📘 {tên gọi} hôm nay: {số câu} câu trong {phút} phút
✅ Đúng lần đầu: {x}/{y}
💪 Tiến bộ: {kỹ năng tăng nhiều nhất} (+{delta})
🎯 Mai tập trung: {kỹ năng 1}, {kỹ năng 2}
🔥 Chuỗi ngày học: {streak}
```

Bỏ học 2 ngày liền: một câu nhẹ nhàng gợi ý bố mẹ hỏi han, không trách.

Báo cáo tuần (Chủ nhật 20:00): bảng 3 kỹ năng yếu nhất có `n >= 5`, số ngày học, nhận xét AI 5 câu (xem `ai-usage.md`), link mở dashboard.

## Chống gửi trùng, gửi lỗi

- Trước khi gửi, ghi `notify_log (day, kind, recipient_id)`. Đã có thì bỏ qua.
- Lỗi mạng thử lại một lần, vẫn lỗi thì ghi `status='failed'` và chuyển sang kênh dự phòng.
- Test: cron chạy hai lần trong một giờ chỉ gửi một tin, webhook sai header trả 401, không có log nào chứa token.
