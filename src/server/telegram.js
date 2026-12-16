// Telegram bot: free notifications for Moon and the parents, plus a few parent commands.
// Chats link themselves with a one-time code (/lienket <code>); the webhook checks Telegram's secret header.
import { dayKey } from '../core.js';
import { itemName, TIERS, DEFAULT_WEEKLY_FOOD_CAP } from '../rewards.js';
import { monthKey } from './http.js';
import { loadState, getSetting, setSetting } from './state.js';
import { listRewards, updateReward } from './rewards.js';
import { dailyParentText, ledgerText, weekStats, esc } from './reports.js';
import { monthSpend, budgetOf } from './ai.js';

export async function tg(env, method, payload, fetcher = fetch) {
  if (!env.TELEGRAM_BOT_TOKEN) return null;
  const res = await fetcher(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
  return res.ok ? res.json() : null;
}
export const send = (env, chatId, text, extra = {}, fetcher) => tg(env, 'sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true, ...extra }, fetcher);

export async function chats(db, role) {
  return (await db.prepare('SELECT chat_id FROM telegram_chats WHERE role = ?').bind(role).all()).results.map(r => r.chat_id);
}
export async function notify(env, role, text, extra, fetcher) {
  for (const id of await chats(env.DB, role)) await send(env, id, text, extra, fetcher);
}

export const rewardButtons = r => ({ reply_markup: { inline_keyboard: [[
  ...(r.status === 'owed' ? [{ text: '✅ Duyệt', callback_data: 'rw:approve:' + r.id }, { text: '✖️ Từ chối', callback_data: 'rw:decline:' + r.id }] : []),
  ...(['owed', 'approved'].includes(r.status) ? [{ text: '🎁 Đã trao', callback_data: 'rw:deliver:' + r.id }] : []),
]] } });
export const rewardText = r => `🎁 Moon vừa mở <b>${esc(TIERS[r.tier]?.label || r.tier)}</b> và nhận <b>${esc(itemName(r.item))}</b>.` + (r.kind === 'food' ? '\nBố mẹ duyệt hoặc đánh dấu đã trao nhé.' : '');

async function roleOf(db, chatId) {
  return (await db.prepare('SELECT role FROM telegram_chats WHERE chat_id = ?').bind(String(chatId)).first())?.role || null;
}

const HELP = {
  parent: 'Lệnh cho bố mẹ:\n/homnay: hôm nay con học chưa\n/tuan: số liệu tuần này\n/no: bố mẹ đang nợ con món gì\n/tang <bac|vang|kimcuong>: tặng con một túi mù\n/tran <số>: số món đồ ăn tối đa mỗi tuần\n/ai: chi phí AI tháng này',
  child: 'Lệnh cho Moon:\n/homnay: hôm nay con đã học gì\n/no: bố mẹ đang nợ con món gì',
};

// Returns nothing; replies are sent through the Bot API.
export async function handleUpdate(env, update, { fetcher = fetch, now = Date.now(), bank = [] } = {}) {
  const db = env.DB;
  if (update.callback_query) {
    const q = update.callback_query, chatId = q.message?.chat?.id;
    const [, action, id] = String(q.data || '').split(':');
    if (await roleOf(db, chatId) !== 'parent') return tg(env, 'answerCallbackQuery', { callback_query_id: q.id, text: 'Chỉ bố mẹ mới thao tác được.' }, fetcher);
    try {
      const r = await updateReward(db, id, action, now);
      await tg(env, 'editMessageText', { chat_id: chatId, message_id: q.message.message_id, text: rewardText(r) + `\nTrạng thái: <b>${{ approved: 'đã duyệt', delivered: 'đã trao', declined: 'từ chối' }[r.status]}</b>`, parse_mode: 'HTML', ...rewardButtons(r) }, fetcher);
      if (r.status === 'delivered') await notify(env, 'child', `🎉 Bố mẹ đã trao <b>${esc(itemName(r.item))}</b>. Ngon miệng nha!`, {}, fetcher);
      return tg(env, 'answerCallbackQuery', { callback_query_id: q.id, text: 'Đã cập nhật.' }, fetcher);
    } catch (e) { return tg(env, 'answerCallbackQuery', { callback_query_id: q.id, text: e.message }, fetcher); }
  }
  const msg = update.message; if (!msg?.text || msg.chat?.type !== 'private') return;
  const chatId = String(msg.chat.id), [cmd, arg = ''] = msg.text.trim().split(/\s+/, 2), command = cmd.split('@')[0].toLowerCase();
  const role = await roleOf(db, chatId), reply = text => send(env, chatId, text, {}, fetcher);

  if (command === '/lienket') {
    const as = arg && arg === env.PARENT_LINK_CODE ? 'parent' : arg && arg === env.CHILD_LINK_CODE ? 'child' : null;
    if (!as || arg.length < 6) return reply('Mã liên kết không đúng.');
    await db.prepare('INSERT INTO telegram_chats (chat_id, role, name, linked_at) VALUES (?, ?, ?, ?) ON CONFLICT(chat_id) DO UPDATE SET role = excluded.role, name = excluded.name').bind(chatId, as, String(msg.from?.first_name || '').slice(0, 60), now).run();
    return reply(as === 'parent' ? '✅ Đã liên kết tài khoản bố mẹ.\n\n' + HELP.parent : '✅ Chào Moon! Lém sẽ nhắn con mỗi tối. 🐷\n\n' + HELP.child);
  }
  if (!role) return reply('Xin chào! Đây là bot của Moonie English. Gửi /lienket &lt;mã&gt; để liên kết (bố mẹ giữ mã).');
  const { state } = await loadState(db), today = dayKey(new Date(now));
  if (command === '/homnay') return reply(state ? dailyParentText(state, today) : 'Chưa có dữ liệu học nào.');
  if (command === '/no') return reply(ledgerText(await listRewards(db)));
  if (role !== 'parent') return reply(HELP.child);
  if (command === '/tuan') {
    if (!state) return reply('Chưa có dữ liệu học nào.');
    const w = weekStats(state, bank, today);
    return reply(`📅 <b>Tuần ${w.from} → ${w.to}</b>\nHọc ${w.studiedDays} ngày · ${w.minutes} phút · ${w.questions} câu · chuỗi ${w.streak}\n` + (Object.values(w.skills).map(s => `• ${esc(s.label)}: ${s.percent ?? '–'}% (${s.seen} câu mới)`).join('\n') || '• Chưa có câu mới.') + `\nLỗi chưa sửa: ${w.openMistakes}`);
  }
  if (command === '/tang') {
    const tier = { dong: 'bronze', bac: 'silver', vang: 'gold', kimcuong: 'diamond' }[arg.toLowerCase()];
    if (!tier) return reply('Dùng: /tang bac, /tang vang hoặc /tang kimcuong');
    const gifts = await getSetting(db, 'gifts', []);
    gifts.push({ tier, reason: `gift:${tier}:${now}` }); await setSetting(db, 'gifts', gifts.slice(-50));
    await notify(env, 'child', `🎁 Bố mẹ vừa tặng con một <b>${esc(TIERS[tier].label)}</b>! Vào Moonie English để mở nhé.`, {}, fetcher);
    return reply(`Đã tặng ${TIERS[tier].label}.`);
  }
  if (command === '/tran') {
    const n = Number(arg); if (!Number.isInteger(n) || n < 0 || n > 14) return reply(`Dùng: /tran 2 (hiện tại ${await getSetting(db, 'weekly_food_cap', DEFAULT_WEEKLY_FOOD_CAP)} món/tuần)`);
    await setSetting(db, 'weekly_food_cap', n); return reply(`Đã đặt tối đa ${n} món đồ ăn mỗi tuần.`);
  }
  if (command === '/ai') return reply(`💸 AI tháng ${monthKey(new Date(now))}: ${(await monthSpend(db)).toFixed(2)} / ${budgetOf(env)} USD`);
  return reply(HELP.parent);
}
