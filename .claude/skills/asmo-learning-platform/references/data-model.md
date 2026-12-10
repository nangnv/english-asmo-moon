# Dữ liệu

## localStorage: từ version 1 lên version 2

Version 1 (hiện tại, xem `initialState()` trong `src/core.js`): `profile, answers, sessions, xp, coins, redemptions, reward, lessonDays, draft`.

Version 2 thêm, **không xoá trường cũ**:

```js
{
  version: 2,
  // ...toàn bộ trường v1 giữ nguyên
  mastery: { 'grammar.reported_speech': { score: 50, n: 0, updated: '2026-12-10' } },
  goals: [ { id, kind: 'asmo'|'school'|'cambridge'|'ielts'|'custom', title, date, targets: { 'grammar': 80 } } ],
  plan: { '2026-12-11': { items: ['pdf-3','pdf-17'], reason: { 'pdf-3': 'weak' } } },
  badges: { 'streak-7': '2026-12-10' },
  settings: { studyDays: [1,2,3,4,5], remindAt: '19:00', minutes: 20 },
  aiQueue: []   // câu AI chờ phụ huynh duyệt, chỉ khi chưa có server
}
```

Quy tắc chuyển:
- Viết `migrate(state)` thuần, test bằng bản v1 mẫu không chứa dữ liệu thật.
- `mastery` được dựng lại từ `answers` có sẵn (chỉ lần đầu, không gợi ý) để không mất lịch sử.
- `validateBackup` nhận cả v1 và v2, luôn trả về v2.
- `exam` cũ (`profile.examDate`) chuyển thành một mục tiêu `kind: 'asmo'`, vẫn sửa được.

## Câu hỏi: thêm trường, không phá cũ

Thêm vào mỗi câu trong `src/bank.json`:
- `skills`: mảng tag chi tiết, ví dụ `["grammar.reported_speech"]`. Câu cũ chưa có thì suy từ `category`.
- `level` giữ thang 1 đến 5.
- `status`: `"approved"` mặc định. Câu AI mới là `"pending"` cho tới khi phụ huynh duyệt.

`category` giữ nguyên 4 giá trị (`vocab, grammar, cloze, reading`) để giao diện cũ không vỡ. Tag chi tiết bắt đầu bằng tên nhóm tương ứng hoặc nằm trong bảng ánh xạ ở `skill-taxonomy.md`.

## D1 (chỉ khi đã chốt hosting)

Xem `schema.sql` cùng thư mục. Nguyên tắc:
- Một bảng `learners` cho một bé, vẫn thiết kế đủ cho nhiều bé về sau.
- `attempts` là nguồn sự thật, `mastery` là bảng tính lại được.
- Lưu tên gọi do phụ huynh đặt, không lưu họ tên đầy đủ.
- Luồng đưa dữ liệu local lên server có màn xác nhận của phụ huynh và xử lý xung đột giữa thiết bị (lấy bản có nhiều `attempts` hơn, hỏi khi lệch lớn).
