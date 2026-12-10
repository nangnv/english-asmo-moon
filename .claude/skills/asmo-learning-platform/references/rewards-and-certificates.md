# Thưởng, huy hiệu, chứng chỉ

## Giữ nguyên luật chống "cày điểm" hiện có

`recordAnswer` trong `src/core.js` đã có: câu mới đúng không gợi ý +10 XP, sửa lỗi +5 XP một lần, câu đã thưởng không thưởng lại, sai vẫn +3 XP cho câu mới để khuyến khích thử. Không phá các test `repeated practice cannot inflate...`.

## Level

`level = floor(sqrt(xp / 50)) + 1`. Level chỉ để vui, không hiển thị như trình độ tiếng Anh.

## Luật huy hiệu dạng dữ liệu

Hiện huy hiệu viết cứng trong `badgeList()` ở `src/home.js` với 6 ảnh trong `src/medals/`. Chuyển dần sang luật JSON để thêm huy hiệu không phải sửa code:

```json
[
  {"id": "01-first-steps", "title": "Bước đầu tiên", "rule": {"type": "sessions", "min": 1}},
  {"id": "02-learning-rhythm", "title": "Nhịp học đều đặn", "rule": {"type": "distinct_days", "min": 3}},
  {"id": "streak-7", "title": "Bảy ngày liền", "rule": {"type": "streak", "min": 7}},
  {"id": "skill-master", "title": "Làm chủ một kỹ năng", "rule": {"type": "mastered_skills", "min": 1}},
  {"id": "fixer-10", "title": "Sửa 10 lỗi", "rule": {"type": "fixed_mistakes", "min": 10}},
  {"id": "goal-reached", "title": "Chạm mục tiêu", "rule": {"type": "goal_progress", "min": 1}}
]
```

Kiểu luật hỗ trợ: `sessions, distinct_days, streak, mastered_skills, fixed_mistakes, first_try_accuracy (kèm min_questions), goal_progress, mock_score`. Hàm `evaluateBadges(state, rules)` thuần, có test, trả về huy hiệu mới đạt để phát sự kiện `badge_unlock`.

Giữ id 6 huy hiệu cũ để học sinh không mất huy hiệu đã có. Ảnh huy hiệu mới thêm vào `medals/` (bản gốc) và `src/medals/` (WebP 288px) theo `src/medals/README.md`.

## Chứng chỉ

3 đến 4 mẫu SVG trong `src/certificates/`, mỗi mẫu có chỗ trống:

`{{nickname}}`, `{{title}}` (ví dụ "Hoàn thành 4 tuần luyện tập"), `{{detail}}` (ví dụ "Câu tường thuật: Đã vững"), `{{date}}` (định dạng vi-VN), `{{signature}}` mặc định "Bố Mẹ".

- Thay chỗ trống bằng text đã escape XML, không chèn HTML.
- Xuất PNG ở trình duyệt: vẽ SVG lên `<canvas>` 2480×1754 (A4 ngang, 300 dpi) rồi `toBlob`. Không dùng AI sinh ảnh.
- Font phải nhúng hoặc dùng font hệ thống có dấu tiếng Việt, kiểm tra chữ "Ư, Ữ, Ặ" hiển thị đúng.
- Chứng chỉ do gia đình trao, ghi rõ "ASMO Quest · gia đình trao tặng", không mô phỏng chứng nhận của ban tổ chức ASMO hay trường.

Khi nào cấp: hoàn thành tuần đủ ngày học, kỹ năng đạt "Đã vững", đạt mục tiêu, streak 30 ngày. Phụ huynh có thể tự cấp thêm từ góc phụ huynh.

## Phần thưởng thật

Giữ tính năng đổi sao lấy quà gia đình hiện có (`reward`, `redemptions`). Không gắn phần thưởng thật vào điểm thi.
