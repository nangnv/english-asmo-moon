# Soạn và duyệt câu hỏi

## Định dạng một câu

```json
{
  "id": "ai-2026w50-rs-01",
  "category": "grammar",
  "skills": ["grammar.reported_speech"],
  "level": 3,
  "prompt": "She said, \"I am tired.\" → She said that she ___ tired.",
  "choices": ["is", "was", "has been", "will be"],
  "answer": 1,
  "explanation": "Câu tường thuật lùi thì: am → was. \"is\" giữ nguyên thì nên sai, \"has been\" và \"will be\" đổi nghĩa.",
  "passage": "",
  "source": "AI tự soạn · gpt-5-mini · phụ huynh đã duyệt 2026-12-12",
  "status": "approved"
}
```

Bắt buộc:
- Đúng 4 lựa chọn, khác nhau sau khi bỏ khoảng trắng và viết thường. `answer` từ 0 đến 3.
- **Chỉ một đáp án đúng**, không mơ hồ. Nghi ngờ thì loại câu.
- `explanation` tiếng Việt, giải thích cả vì sao các lựa chọn nhiễu sai.
- Câu `reading` và `cloze` dạng đoạn phải có `passage`.
- `skills` có trong `assets/skill-taxonomy.json` (hoặc `src/skills.json` khi đã đưa vào app).
- `source` nói thật nguồn: PDF gia đình, AI tự soạn kèm model, hay phụ huynh tự viết. Không ghi "đề chính thức".

## Độ khó

| level | Ý nghĩa |
| --- | --- |
| 1 | Nhận biết, từ quen, câu ngắn |
| 2 | Áp dụng quy tắc cơ bản |
| 3 | Mức lớp 6 nâng cao, có bẫy nhỏ |
| 4 | Mức ASMO, cần hiểu ngữ cảnh |
| 5 | Khó, kết hợp nhiều quy tắc hoặc suy luận |

## Hàng chờ duyệt

1. AI sinh câu vào hàng chờ (`aiQueue` ở local, bảng `items` với `status='pending'` khi có server).
2. Góc phụ huynh có màn "Duyệt câu mới": xem câu, đáp án, giải thích, gắn tag, nút Duyệt, Sửa, Loại.
3. Chỉ câu `approved` được planner giao và được tính vào điểm năng lực.
4. Câu AI con tự tạo trong phiên học (tính năng hiện có) vẫn dùng được ngay để luyện, nhưng không tính vào `mastery` cho tới khi được duyệt.

## Kiểm tra tự động

```sh
node .claude/skills/asmo-learning-platform/scripts/check-bank.mjs            # kiểm tra src/bank.json
node .claude/skills/asmo-learning-platform/scripts/check-bank.mjs file.json  # kiểm tra file khác
```

Script báo lỗi cấu trúc, lựa chọn trùng, thiếu passage, tag lạ, id trùng. Câu chưa có `skills` chỉ là cảnh báo để không làm vỡ bank 40 câu hiện tại.
