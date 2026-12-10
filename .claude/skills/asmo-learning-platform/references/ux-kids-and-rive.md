# Giao diện cho con và điểm gắn animation Rive

## Quy tắc giao diện

- Giao diện phụ huynh viết tiếng Việt. Giao diện con: câu hỏi tiếng Anh, hướng dẫn tiếng Việt ngắn.
- Mỗi màn một việc. Phản hồi đúng sai ngay sau khi chấm (thanh phản hồi đã có trong `src/lesson.js`).
- Sai không bị trừ XP, không màu đỏ chói toàn màn, không âm thanh chê. Dùng mascot `asmo-try-again` để động viên.
- Giữ phím tắt 1 đến 4 và Enter đã có test hồi quy. Nút chạm tối thiểu 44 px.
- Tôn trọng `prefers-reduced-motion` (CSS đã tắt animation, Rive cũng phải dừng).
- Bảng màu, font, biến CSS nằm ở `:root` trong `src/style.css`. Không thêm màu ngoài hệ thống.

## Sự kiện animation

Logic học không gọi Rive trực tiếp. Nó phát sự kiện trên `window`, lớp animation tự nghe:

```js
window.dispatchEvent(new CustomEvent('asmo:fx', { detail: { type: 'answer_correct', combo: 3 } }));
```

| type | Khi nào | Dữ liệu | Ảnh tĩnh dự phòng |
| --- | --- | --- | --- |
| `idle` | Màn chờ, home | | `asmo-welcome` |
| `thinking` | Đang làm câu | | `asmo-study` |
| `answer_correct` | Chấm đúng | `combo` | `asmo-correct` |
| `answer_wrong` | Chấm sai | | `asmo-try-again` |
| `combo` | 3, 5, 10 câu đúng liên tiếp | `count` | `asmo-correct` |
| `level_up` | Lên level | `level` | huy hiệu |
| `badge_unlock` | Đạt huy hiệu mới | `badgeId` | ảnh huy hiệu |
| `streak_up` | Chuỗi ngày tăng | `days` | |
| `session_done` | Xong phiên | `accuracy` | `asmo-correct` |
| `rest` | Hôm nay đã học đủ hoặc ngày nghỉ | | `asmo-rest` |

Viết helper `fx(type, detail)` trong `src/core.js` hoặc một file `src/fx.js`, có test rằng mỗi đường chấm điểm phát đúng một sự kiện.

## Giao việc cho skill Rive

Việc làm file `.riv` và runtime thuộc về skill Rive. Skill này chỉ đặt hợp đồng:

- File Rive linh vật: state machine `Mascot` với input trigger `correct`, `wrong`, `combo`, `cheer`, input boolean `thinking`, `resting`.
- File cảnh: `LevelUp` (input số `level`), `BadgeUnlock` (input số `badgeIndex`), `StreakFlame` (input số `days`).
- Linh vật bám theo nhân vật ASMO Moon hiện có trong `mascot/` (nhân vật của gia đình), không dùng nhân vật có bản quyền.
- Runtime web nạp lười khi màn cần, tổng các file `.riv` nhỏ gọn. Bundle hiện nhúng mọi thứ vào một Worker, nên kiểm tra kích thước `worker/index.js` sau khi thêm. Nếu quá nặng, phục vụ `.riv` như tài nguyên riêng.
- Nạp lỗi, đang `prefers-reduced-motion`, hoặc máy yếu: hiện ảnh tĩnh trong bảng trên, app vẫn chạy bình thường.
- Content-Security-Policy trong `src/server.js` đang chặn nguồn ngoài. Thêm runtime Rive thì phải nhúng vào bundle hoặc cập nhật CSP có chủ đích, có test.
