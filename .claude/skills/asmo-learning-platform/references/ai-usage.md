# Dùng OpenAI tiết kiệm

Code gọi API nằm ở `openAI()` trong `src/server.js` (Responses API, `store:false`). Giữ cách gọi này, chỉ thêm tham số model theo việc.

## Model cho từng việc

| Việc | Model đề xuất | Trần output | Ghi chú |
| --- | --- | --- | --- |
| Gợi ý, giải thích, chat | `OPENAI_MODEL` hiện tại | 2600 (đang dùng) | Việc tương tác, giữ như cũ |
| Gắn tag kỹ năng cho câu | gpt-5-nano | 300 | Trả JSON, phụ huynh duyệt |
| Nhận xét tuần cho phụ huynh | gpt-5-mini | 600 | Chỉ gửi số liệu đã tóm tắt |
| Sinh câu hàng loạt | gpt-5-mini qua Batch API | theo lô | Rẻ khoảng một nửa, không cần trả lời ngay |
| Chấm bài viết ngắn | gpt-5-mini | 500 | Rubric cố định |

Tên model và giá thay đổi theo thời gian. Trước khi đổi model, kiểm tra trang giá của OpenAI và cập nhật bảng này. Model đọc từ biến môi trường theo việc (`OPENAI_MODEL_REPORT`, `OPENAI_MODEL_TAG`...), mặc định về `OPENAI_MODEL`.

## Ngân sách

- Đặt hạn mức chi tiêu tháng trên tài khoản OpenAI. Đó là lớp chặn thật duy nhất.
- Khi có D1: mỗi lần gọi ghi `ai_cost_log`. Tổng tháng vượt `AI_MONTHLY_USD` (mặc định 3) thì tắt việc chạy nền (báo cáo AI, sinh câu), vẫn giữ gợi ý cho con.
- Rate limit hiện tại chỉ nằm trong bộ nhớ từng isolate, không phải hạn mức chi phí (`docs/PROJECT_STATUS.md`).

## Gửi gì cho model

Được gửi: nội dung câu hỏi, câu trả lời của lần này, bảng tóm tắt dạng `{skill, score, n, gap, đúng/sai tuần này}`.
Không gửi: tên thật, email, chat_id, toàn bộ lịch sử, đáp án khi đang ở chế độ gợi ý (đã có test `hint does not send the answer`).

## Prompt mẫu: nhận xét tuần

```
instructions: Bạn viết nhận xét học tập hằng tuần cho phụ huynh của một học sinh lớp 6 học tiếng Anh.
Viết tiếng Việt, tối đa 5 câu, giọng ấm áp, cụ thể. Nêu 1 tiến bộ có số liệu, 1 đến 2 kỹ năng nên
tập trung tuần tới, 1 gợi ý câu phụ huynh có thể hỏi con. Không so sánh với bạn khác, không dự đoán
điểm thi hay huy chương. Kỹ năng có n dưới 5 thì nói là chưa đủ dữ liệu.
input: {"week":"2026-12-07..2026-12-13","days_studied":4,"questions":46,"first_try_accuracy":0.71,
        "skills":[{"id":"grammar.reported_speech","label":"Câu tường thuật","score":48,"n":9,"gap":32,"delta":6}]}
```

## Sinh câu

Dùng lại `questionSchema` và các kiểm tra sau khi parse đang có trong nhánh `generate` (4 lựa chọn khác nhau, đúng một đáp án, reading phải có passage). Thêm trường `skills` và `level` vào schema. Câu sinh ra luôn có `status: "pending"` và `source` ghi model. Chi tiết ở `item-authoring.md`.
