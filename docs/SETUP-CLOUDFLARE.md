# Cài đặt Moonie English trên Cloudflare (dành cho bố)

Tất cả bước dưới đây miễn phí, trừ tiền AI (Anthropic, có trần chi phí). Làm một lần, khoảng 30 đến 45 phút.
Không dán key hay mã bí mật vào chat, vào GitHub hay vào file trong repo: chỉ nhập qua lệnh `wrangler secret put`.

## 0. Chuẩn bị

- Node.js 22 trở lên, repo này đã clone về máy.
- Tài khoản Cloudflare (miễn phí): https://dash.cloudflare.com/sign-up
- Đăng nhập wrangler: `npx wrangler@4 login`

## 1. Cơ sở dữ liệu D1

```sh
npx wrangler@4 d1 create moonie
```

Chép `database_id` in ra vào `wrangler.toml` (dòng `REPLACE_WITH_ID...`), rồi tạo bảng:

```sh
npm run db:migrate
```

## 2. Khoá AI (Anthropic)

1. Vào https://console.anthropic.com, tạo API key.
2. Trong Billing, đặt giới hạn chi tiêu tháng khoảng 10 USD (lớp bảo vệ thứ hai; Worker tự chặn ở `AI_MONTHLY_USD` = 8).
3. `npx wrangler@4 secret put ANTHROPIC_API_KEY` rồi dán key.

## 3. Bot Telegram

1. Nhắn @BotFather trên Telegram: `/newbot`, đặt tên (ví dụ "Heo Lém Moonie"), nhận token.
2. Tạo các bí mật (mã liên kết tự nghĩ, ít nhất 6 ký tự, khác nhau):

```sh
npx wrangler@4 secret put TELEGRAM_BOT_TOKEN
npx wrangler@4 secret put TELEGRAM_WEBHOOK_SECRET   # chuỗi ngẫu nhiên, chỉ chữ, số, _ và -
npx wrangler@4 secret put PARENT_LINK_CODE          # mã cho bố mẹ
npx wrangler@4 secret put CHILD_LINK_CODE           # mã cho Moon
```

## 4. Triển khai lần đầu

```sh
npm run deploy
```

Wrangler in ra địa chỉ dạng `https://moonie-english.<tên-tài-khoản>.workers.dev`.

## 5. Đăng nhập gia đình (Cloudflare Access)

1. Cloudflare dashboard > Workers & Pages > `moonie-english` > tab **Access** > **Protect this Worker behind Access** > chọn **All traffic**.
2. Chính sách: **Allow**, điều kiện **Emails** = email của Moon, bố, mẹ. Cách đăng nhập: mã một lần qua email (mặc định) hoặc thêm Google trong Zero Trust > Settings > Authentication.
3. Lấy **Application Audience (AUD) Tag** của ứng dụng Access vừa tạo (Zero Trust > Access > Applications > ứng dụng > Overview) và tên miền nhóm dạng `<team>.cloudflareaccess.com` (Zero Trust > Settings, mục Team domain).
4. Nhập cấu hình:

```sh
npx wrangler@4 secret put ACCESS_AUD
npx wrangler@4 secret put FAMILY_EMAILS   # ví dụ: moon@gmail.com:child,bo@gmail.com:parent,me@gmail.com:parent
```

   và sửa `ACCESS_TEAM_DOMAIN` trong `wrangler.toml`, rồi `npm run deploy` lại.

5. Mở chừa đường cho Telegram: Zero Trust > Access > Applications > **Add an application** > Self-hosted, tên miền là địa chỉ workers.dev ở trên với đường dẫn `telegram/webhook`, chính sách hành động **Bypass**, bao gồm **Everyone**. Webhook vẫn được bảo vệ bằng `TELEGRAM_WEBHOOK_SECRET`.

## 6. Nối webhook và liên kết từng người

```sh
curl "https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://moonie-english.<tài-khoản>.workers.dev/telegram/webhook&secret_token=<TELEGRAM_WEBHOOK_SECRET>"
```

Sau đó bố, mẹ nhắn bot `/lienket <PARENT_LINK_CODE>`, Moon nhắn `/lienket <CHILD_LINK_CODE>`.

## Lịch tự động (giờ Việt Nam)

| Giờ | Việc |
| --- | --- |
| 19:30 hằng ngày | Nhắc Moon nếu hôm đó chưa học |
| 21:30 hằng ngày | Tóm tắt ngày cho bố mẹ |
| 20:00 Chủ nhật | Báo cáo tuần do AI viết |

## Lệnh bot cho bố mẹ

`/homnay`, `/tuan`, `/no` (đang nợ con món gì), `/tang bac|vang|kimcuong` (tặng túi mù), `/tran <số>` (số món đồ ăn tối đa mỗi tuần, mặc định 2), `/ai` (chi phí AI tháng này).
