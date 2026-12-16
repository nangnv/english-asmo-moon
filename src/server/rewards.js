// Server side of blind bags: decides eligibility from the stored progress and draws the content.
import { dayKey } from '../core.js';
import { earnedBags, drawReward, isoWeek, weekDays, DEFAULT_WEEKLY_FOOD_CAP, TIERS } from '../rewards.js';
import { httpError } from './http.js';
import { getSetting } from './state.js';

export async function listRewards(db) {
  return (await db.prepare('SELECT * FROM rewards ORDER BY created_at DESC LIMIT 500').all()).results || [];
}

export async function readyBags(db, state, today = dayKey()) {
  const claimed = new Set((await db.prepare('SELECT reason FROM rewards').all()).results.map(r => r.reason));
  const gifts = (await getSetting(db, 'gifts', [])).map(g => ({ tier: g.tier, reason: g.reason, gift: true }));
  return [...earnedBags(state || { sessions: [], answers: {} }, today), ...gifts].filter(b => !claimed.has(b.reason));
}

// Opens one ready bag. The reason's unique index makes a double tap open it only once.
export async function openBag(db, state, reason, { now = Date.now(), rng = Math.random, today = dayKey(new Date(now)) } = {}) {
  const bag = (await readyBags(db, state, today)).find(b => b.reason === reason);
  if (!bag) throw httpError(409, 'Túi này chưa mở được hoặc đã mở rồi.');
  const all = await listRewards(db);
  const week = new Set(weekDays(today));
  const foodThisWeek = all.filter(r => r.kind === 'food' && r.status !== 'declined' && week.has(dayKey(new Date(Number(r.created_at))))).length;
  const cap = await getSetting(db, 'weekly_food_cap', DEFAULT_WEEKLY_FOOD_CAP);
  const lastItem = all.find(r => r.tier === bag.tier)?.item || null;
  const owned = all.filter(r => r.kind === 'sticker').map(r => r.item);
  const drawn = drawReward({ tier: bag.tier, foodThisWeek, cap, lastItem, owned, rng });
  const reward = { id: crypto.randomUUID(), tier: bag.tier, kind: drawn.kind, item: drawn.item, reason, status: drawn.kind === 'food' ? 'owed' : 'delivered', created_at: now, updated_at: now };
  try {
    await db.prepare('INSERT INTO rewards (id, tier, kind, item, reason, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(reward.id, reward.tier, reward.kind, reward.item, reward.reason, reward.status, now, now).run();
  } catch { throw httpError(409, 'Túi này đã được mở.'); }
  return { ...reward, capped: Boolean(drawn.capped), label: TIERS[bag.tier].label, week: isoWeek(today) };
}

// action: [allowed current statuses, next status]. Delivering an owed item skips the approval step.
const NEXT = { approve: [['owed'], 'approved'], deliver: [['owed', 'approved'], 'delivered'], decline: [['owed'], 'declined'] };
export async function updateReward(db, id, action, now = Date.now()) {
  const step = NEXT[action]; if (!step) throw httpError(400, 'Thao tác không hợp lệ.');
  const row = await db.prepare('SELECT * FROM rewards WHERE id = ?').bind(id).first();
  if (!row) throw httpError(404, 'Không tìm thấy phần thưởng.');
  if (!step[0].includes(row.status)) throw httpError(409, 'Phần thưởng đang ở trạng thái khác.');
  await db.prepare('UPDATE rewards SET status = ?, updated_at = ? WHERE id = ?').bind(step[1], now, id).run();
  return { ...row, status: step[1], updated_at: now };
}
