# Mục tiêu và lịch học

## Mục tiêu

Một bé có thể có nhiều mục tiêu cùng lúc, mỗi mục tiêu có ngày đích và mức điểm mong muốn.

| kind | Ví dụ | Ghi chú |
| --- | --- | --- |
| `asmo` | Vòng ASMO kế tiếp | Ngày lấy từ phụ huynh, sửa được. Không mặc định cấu trúc đề |
| `school` | Kiểm tra cuối HK2 | Có thể gắn bộ câu riêng của trường |
| `cambridge` | KET, PET | Mốc trung gian hợp tuổi lớp 6 |
| `ielts` | Band mục tiêu dài hạn | Chỉ hiển thị như mốc xa, không quy đổi điểm app ra band |
| `custom` | "Vững câu tường thuật trước Tết" | Mục tiêu theo kỹ năng |

Quy tắc:
- `targets` đặt theo nhóm (`"grammar": 80`) hoặc kỹ năng (`"grammar.reported_speech": 85`).
- Màn hình con: đếm ngược tới mục tiêu gần nhất, thanh tiến độ = trung bình `min(score / target, 1)` của các kỹ năng trong `targets` có `n >= 5`.
- Không viết "con sẽ đạt band X" hay "chắc chắn được huy chương". Điểm app không phải điểm chuẩn hoá (xem `AGENTS.md`).
- Ngày đích qua rồi thì mục tiêu chuyển sang "đã kết thúc", giữ lịch sử, không xoá.

## Lịch học trong app

View tháng dựng từ `settings.studyDays` và `plan`. Mỗi ô ngày có trạng thái: đã học (đủ suất), học một phần, bỏ lỡ, ngày nghỉ, ngày có mục tiêu. Phụ huynh đổi ngày học và giờ nhắc trong góc phụ huynh.

## Feed lịch `.ics` (cần server)

Mục đích: bố, mẹ và thiết bị của con đăng ký vào Google Calendar hoặc Apple Calendar, chuông nhắc của điện thoại chạy miễn phí.

- Đường dẫn `/calendar/<token>.ics`, `token` ngẫu nhiên dài, thu hồi được. Không cần đăng nhập vì ứng dụng lịch không đăng nhập được, nên feed **không** chứa điểm số hay tên thật.
- Mỗi ngày học là một `VEVENT` lúc `remindAt`, dài `minutes`, có `VALARM` trước 10 phút, tiêu đề kiểu "Học tiếng Anh 20 phút". Ngày mục tiêu là sự kiện cả ngày.
- `UID` ổn định theo ngày để ứng dụng lịch cập nhật thay vì nhân đôi. Giờ ghi `TZID=Asia/Ho_Chi_Minh`.
- Test: feed hợp lệ RFC 5545 (dòng CRLF, gập dòng 75 ký tự), token sai trả 404.
