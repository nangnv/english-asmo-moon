# Điểm năng lực và planner giao bài

Mọi hàm ở đây là hàm thuần trong `src/core.js`, không gọi mạng, có test.

## Điểm năng lực (mastery) từng kỹ năng

Mỗi kỹ năng có `score` 0 đến 100 (khởi đầu 50) và `n` là số lần đo.

Chỉ cập nhật khi câu trả lời là **lần đầu gặp câu đó** hoặc **ôn lại sau ít nhất 2 ngày**. Câu làm lại ngay trong phiên không tính.

```
alpha    = n < 5 ? 0.30 : 0.15                 // học nhanh lúc đầu, ổn định về sau
weight   = (tag chính ? 1 : 0.5)
         * (assisted ? 0.5 : 1)                // có gợi ý thì tính nửa
         * (lần ôn lại ? 0.5 : 1)
d        = level - 3                           // level 1..5
nếu đúng: score += alpha * weight * (1 + 0.15 * d) * (100 - score)
nếu sai:  score -= alpha * weight * (1 - 0.15 * d) * score
n += 1 (chỉ khi weight >= 0.5)
```

Ý nghĩa: đúng câu khó được cộng nhiều hơn, sai câu dễ bị trừ nhiều hơn. Câu trả lời dưới 3 giây ghi cờ `fast` và không cập nhật điểm (có thể là đoán).

Hiển thị:
- `n < 5`: "Chưa đủ dữ liệu", không tô màu mạnh, không đưa vào báo cáo điểm yếu.
- `score >= 80` và `n >= 8`: "Đã vững".
- Điểm nhóm = trung bình có trọng số `n` của các kỹ năng trong nhóm.

### Ví dụ tính tay

Kỹ năng mới (score 50, n 0), câu level 4, đúng, không gợi ý: `50 + 0.30 × 1 × 1.15 × 50 = 67.25`.
Câu tiếp level 2, sai: `67.25 − 0.30 × 1 × 1.15 × 67.25 = 44.05`.

Test bắt buộc: hai ví dụ trên, câu `assisted`, câu ôn lại trong ngày không đổi điểm, dựng lại `mastery` từ `answers` v1.

## Gap

`gap(skill) = target − score`, với `target` lấy từ mục tiêu đang hoạt động gần ngày nhất. Mục tiêu đặt theo nhóm thì áp cho mọi kỹ năng trong nhóm. Không có mục tiêu thì mặc định 75.

## Planner: bài của một ngày

Số câu: giữ công thức hiện có `clamp(round(minutes / 2), 4, 12)` để không đổi trải nghiệm.

Chia suất theo thứ tự ưu tiên:
1. **Ôn lại** (khoảng 15%, tối thiểu 1 câu nếu có): câu sai đến hạn theo `due` đang có trong `recordAnswer`.
2. **Điểm yếu** (khoảng 60%): 3 kỹ năng có `gap` lớn nhất trong số kỹ năng `n >= 5`, cộng kỹ năng `n < 5` để thu thêm dữ liệu. Chọn câu chưa gặp, level gần `score / 20` nhất.
3. **Theo lộ trình** (khoảng 25%): kỹ năng mục tiêu cần mà con chưa gặp nhiều.

Luật phụ:
- Xen kẽ nhóm, không quá 3 câu liên tiếp cùng kỹ năng (giữ tinh thần `chooseQuestions` hiện có).
- Không lặp một câu trong 3 ngày, trừ câu ôn đến hạn.
- Hết câu chưa gặp cho một kỹ năng thì đánh dấu kỹ năng đó vào hàng "cần sinh thêm câu", không lấy bừa câu đã vững.
- Còn 14 ngày tới một mục tiêu có đề thi thử: mỗi 3 ngày chèn một phiên thi thử thay bài thường.
- Bỏ học một ngày: không dồn bài, ngày sau vẫn là một suất bình thường.
- Mỗi câu lưu `reason` (`review`, `weak`, `roadmap`) để giao diện và báo cáo giải thích được vì sao giao câu đó.

Khi chưa có server, planner chạy lúc con mở app lần đầu trong ngày. Khi có server, cron 21:00 chạy trước cho ngày mai.
