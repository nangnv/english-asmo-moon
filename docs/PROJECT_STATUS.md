# Trạng thái bàn giao — 31/10/2026

## Mục tiêu

Giúp học sinh lớp 6 thích học tiếng Anh, biết lỗi sai, sửa được lỗi và thấy tiến bộ trước vòng Quốc gia ASMO ngày 22/11/2026. Phụ huynh cần theo dõi được quá trình và con phải dùng được trên máy riêng, không cần tài khoản ChatGPT.

## Moonie English (nhánh `claude/moonie-english`, chưa merge/deploy)

Đang làm lại thành Moonie English: mục tiêu mới là chương trình Cambridge Stage 7 trên lớp và lộ trình IELTS 8.0; ASMO quốc tế không còn là mục tiêu. Giai đoạn 0 đã có: bảng màu và nhận diện Moonie (`docs/DESIGN-SYSTEM.md`), heo Lém tạm bằng SVG (`scripts/build-mascot.mjs`). Chủ dự án đã chốt Cloudflare + Claude (16/12/2026). Giai đoạn 1a (máy chủ) đã viết và có kiểm thử: đăng nhập qua Cloudflare Access, tiến độ trên D1 có chống ghi đè, túi mù 4 hạng với trần món/tuần, AI Claude có trần chi phí, bot Telegram (liên kết bằng mã, lệnh bố mẹ, nút duyệt/đã trao), lịch nhắc 19:30, tóm tắt 21:30, báo cáo tuần Chủ nhật. Giai đoạn 1b (trình duyệt) đã có: `src/sync.js` nhận diện đăng nhập qua `/api/me`, đẩy tiến độ lên `/api/state` (gộp khi xung đột 409, hỏi trước khi đưa dữ liệu cũ lên lần đầu, bố mẹ xem chỉ đọc); `src/bags.js` trang Túi mù: túi chờ mở, hiệu ứng lắc rồi lật món, album 18 sticker, sổ nợ thưởng có nút Duyệt/Đã trao cho bố mẹ. Không đăng nhập thì app vẫn chạy như cũ bằng localStorage. Chưa triển khai: chưa có tài khoản Cloudflare/D1/bot thật; website cũ trên Sites không còn được build từ nhánh này.

## Đã triển khai

- Website: https://asmo-english-quest-nang.nangnv.chatgpt.site
- Hosted riêng tư bằng Sites; truy cập vẫn qua ChatGPT sign-in.
- Đánh giá đầu vào cân bằng 4 kỹ năng, luyện theo kỹ năng và bài hằng ngày.
- 40 câu từ PDF, lời giải tiếng Việt, thi thử theo PDF 40 câu / 60 phút.
- Sổ lỗi, lịch ôn, mẹo học, lộ trình đến ngày thi.
- Lưu localStorage, tiếp tục bài đang làm, xuất/nhập bản sao JSON.
- Tách điểm lần đầu, câu có gợi ý và ôn lại; XP, sao, huy hiệu, đổi quà cùng gia đình.
- Tích hợp OpenAI Responses API cho gợi ý, giải thích, chat và tạo bộ 4 câu.
- Giao diện kiểu học-qua-trò-chơi (nhánh `claude/home-redesign`, chưa merge/deploy): Home là lộ trình 4 chặng theo kế hoạch, mỗi nút là một chế độ luyện có thật (đánh giá đầu vào, 4 kỹ năng, ôn lỗi, thi thử); màn làm bài một câu mỗi màn với thanh phản hồi đúng/sai, phím 1–4/Enter; màn kết quả có XP, độ chính xác, streak. Header hiển thị streak/XP/sao. Font Nunito, nút nổi khối, màu Lavender & Cream cùng màu nhấn cho từng kỹ năng (`:root` trong `src/style.css`). Mascot `src/mascot/`, huy hiệu `medals/` + `src/medals/`. Mục tiêu tuần 5 ngày là mặc định trong `src/home.js`. Trạng thái AI chưa sẵn sàng khóa nút gửi/gợi ý/tạo câu.
- Bản sửa review `codex/home-redesign-fixes` (gộp vào `claude/home-redesign`, chưa merge `main`/deploy): Enter chấm bài khi focus ở đáp án đang chọn; Enter trên đáp án khác thì chọn đáp án đó trước. Phiên kết thúc sớm (`finish(true)`) không được tính hoàn thành; phiên lưu mới có trường `completed`, dữ liệu cũ suy ra từ nhãn "· phiên ngắn". Tên hồ sơ dài được rút gọn trong header.
- 20 kiểm thử tự động (12 nền tảng, 8 hồi quy giao diện trong `tests/ui-regressions.test.mjs`). Ngày 31/10 đã kiểm tra trên Chrome headless: phím 1–4/Enter, kết thúc sớm bài đầu vào, header tên dài từ 320 đến 1440px.

## Giới hạn đã biết

- Chưa có Google login trực tiếp hoặc tên đăng nhập/mật khẩu riêng của app.
- Chưa có Supabase project/schema/auth được cấu hình cho ứng dụng.
- Chưa đồng bộ tiến độ giữa thiết bị, chưa có phân quyền phụ huynh/học sinh.
- Khu phụ huynh hiện là giao diện dùng chung, không khóa mật khẩu.
- Lần gọi API thật ngày 29/10 trả `credit_balance_exhausted`. Key đã cấu hình nhưng chưa xác nhận AI hoạt động thành công sau khi bổ sung tín dụng. Không suy đoán số dư hiện tại.
- Câu AI chỉ kiểm tra định dạng, chưa được giáo viên thẩm định độc lập.
- Rate limit ở bộ nhớ từng Worker isolate, chưa phải hạn mức chi phí bền vững.
- Điểm bài luyện không phải năng lực chuẩn hóa hoặc dự đoán điểm/huy chương ASMO.

## Việc tiếp theo

### Moonie English

1. Bố tạo tài nguyên theo `docs/SETUP-CLOUDFLARE.md` rồi chạy thử trên Cloudflare.
2. Lộ trình unit Cambridge Stage 7 thay cho lộ trình ASMO ở trang Hôm nay/Lộ trình; nhánh IELTS theo CEFR.
3. Bảng phụ huynh: lịch tuân thủ, lỗ hổng kỹ năng, gợi ý năng khiếu.
4. Thay heo Lém SVG tạm bằng hình gen theo backlog.

### Mục cũ (ASMO Quest, giữ để tham khảo)

### P1 — Đăng nhập độc lập

Người dùng muốn con đăng nhập Google trực tiếp mà không cần ChatGPT. Phương án đã thảo luận: Google OAuth + Supabase Auth. Đây là phương án đề xuất, chưa triển khai.

Tiêu chí hoàn thành:

- Link mở trên trình duyệt chưa đăng nhập ChatGPT vẫn đến màn hình đăng nhập của app.
- Google login, callback, đăng xuất và phiên hết hạn hoạt động.
- Chỉ tài khoản được gia đình cho phép mới gọi được AI hoặc đọc dữ liệu học sinh.
- API kiểm tra phiên phía máy chủ; không tin email hoặc user ID do browser tự khai báo.
- API key OpenAI không xuất hiện trong client bundle.
- Kiểm thử cả truy cập hợp lệ, chưa đăng nhập và tài khoản không được cấp quyền.

Lưu ý: Sites private gate chạy trước ứng dụng; thêm nút Google trong UI không tự bỏ được cổng này. Cần xác minh phương án hosting/access được hỗ trợ, hoặc chuyển hosting khi được người dùng đồng ý. Không mở public rồi để endpoint AI không có xác thực thay thế. Cấu hình Google cần OAuth client của chủ dự án và callback URL thật; không yêu cầu gửi Client Secret qua chat.

### P1 — Tiến độ theo tài khoản

Thiết kế dữ liệu một học sinh và quyền xem của phụ huynh. Kiểm soát truy cập ở server/database; nếu dùng Supabase, bật RLS đúng quyền sở hữu. Có luồng nhập dữ liệu local cũ với xác nhận của gia đình và xử lý xung đột giữa thiết bị.

### P2 — Chất lượng học và ngân hàng câu hỏi

Thêm câu có nguồn, rà soát đáp án mơ hồ; tách bài đánh giá tương đương và bài ôn. Chỉ nhận xét tiến bộ trong phạm vi dữ liệu đủ hỗ trợ. Không dùng điểm XP làm thang trình độ tiếng Anh.

## Nguồn nội dung

PDF nội bộ (không có trên GitHub) `reference/asmo-grade6-practice.pdf`: 40 câu và đáp án; đã nhập vào bank. Câu 36 đổi “before 15 June” thành “by 15 June” để khớp đáp án nguồn.

PDF nội bộ (không có trên GitHub) `reference/asmo-practice-52-questions.pdf`: đã đọc tham khảo, chưa nhập vào bank vì không có đáp án đi kèm.

Chưa xác nhận hai PDF là đề chính thức. Không mặc định cấu trúc 40 câu/60 phút là cấu trúc chính thức của ASMO.
