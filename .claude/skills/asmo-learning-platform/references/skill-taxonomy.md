# Cây kỹ năng

Danh sách máy đọc: `assets/skill-taxonomy.json` (36 kỹ năng, bản khởi đầu, chờ phụ huynh duyệt). Khi đưa vào app, chép sang `src/skills.json` và để `scripts/bundle.mjs` nhúng như `bank.json`.

## Quy ước

- `id` dạng `<nhóm>.<kỹ_năng>`, chữ thường, gạch dưới. Không đổi `id` đã dùng vì `mastery` và `attempts` tham chiếu tới nó. Muốn đổi tên hiển thị thì sửa `label_vi`.
- Nhóm hiện có của app: `vocab, grammar, cloze, reading`. Nhóm mới `writing, listening` chỉ hiện trong giao diện khi đã có câu hỏi.
- Mỗi câu có 1 đến 2 tag. Tag đầu là kỹ năng chính, dùng để tính điểm với trọng số 1. Tag thứ hai trọng số 0,5.
- Câu chưa gắn tag dùng `category_fallback`, nhưng câu đó **không** được tính vào điểm năng lực chi tiết, chỉ vào điểm nhóm.

## Gắn tag cho 40 câu hiện có

1. Nhờ AI đề xuất tag (gpt-5-nano đủ dùng), xuất ra một bảng `id, prompt rút gọn, tag đề xuất`.
2. Phụ huynh duyệt bảng, sửa chỗ sai.
3. Ghi vào `src/bank.json`, chạy `scripts/check-bank.mjs`.

## Thêm kỹ năng mới

Thêm vào JSON, ghi lý do trong PR. Kỹ năng mới cần ít nhất 5 câu được duyệt trước khi planner giao bài cho nó.
