// Blind-bag rewards: harder milestones open bigger bags; the server draws what is inside.
// Shared by the Worker (authoritative) and the browser (to show which bags are ready).
import { dayKey, currentStreak } from './core.js';

export const TIERS = {
  bronze: { label: 'Thẻ cào Đồng', how: 'Xong bài hằng ngày' },
  silver: { label: 'Túi mù Bạc', how: 'Học đủ 5 ngày trong tuần' },
  gold: { label: 'Túi mù Vàng', how: '25 câu mới, đúng lần đầu từ 80%' },
  diamond: { label: 'Túi mù Kim cương', how: '30 ngày học liên tục hoặc bố mẹ tặng' },
};
export const TIER_ORDER = ['bronze', 'silver', 'gold', 'diamond'];

export const FOODS = [
  { id: 'poca', name: 'Snack POCA', tier: 'bronze' },
  { id: 'burger', name: 'Burger', tier: 'silver' },
  { id: 'fried-chicken', name: 'Gà rán', tier: 'silver' },
  { id: 'korean', name: 'Món Hàn', tier: 'gold' },
  { id: 'japanese', name: 'Món Nhật', tier: 'gold' },
  { id: 'hotpot', name: 'Lẩu Haidilao', tier: 'diamond' },
  { id: 'steak', name: 'Steak', tier: 'diamond' },
];
export const STICKERS = [
  { id: 'lem-astronaut', name: 'Lém phi hành gia', rare: false },
  { id: 'lem-detective', name: 'Lém thám tử', rare: false },
  { id: 'lem-chef', name: 'Lém đầu bếp', rare: false },
  { id: 'lem-ninja', name: 'Lém ninja', rare: false },
  { id: 'lem-rockstar', name: 'Lém ngôi sao nhạc rock', rare: false },
  { id: 'lem-footballer', name: 'Lém cầu thủ', rare: false },
  { id: 'lem-wizard', name: 'Lém phù thuỷ', rare: false },
  { id: 'lem-pilot', name: 'Lém phi công', rare: false },
  { id: 'lem-scientist', name: 'Lém nhà khoa học', rare: false },
  { id: 'lem-superhero', name: 'Lém siêu anh hùng', rare: false },
  { id: 'lem-pirate', name: 'Lém cướp biển', rare: false },
  { id: 'lem-dj', name: 'Lém DJ', rare: false },
  { id: 'rare-rocket', name: 'Lém cưỡi tên lửa', rare: true },
  { id: 'rare-throne', name: 'Lém trên ngai sách vàng', rare: true },
  { id: 'rare-moon-surf', name: 'Lém lướt trăng', rare: true },
  { id: 'rare-trophy', name: 'Lém ôm cúp', rare: true },
  { id: 'rare-constellation', name: 'Chòm sao Lém', rare: true },
  { id: 'rare-ice-cream', name: 'Lém và cây kem khổng lồ', rare: true },
];
export const DEFAULT_WEEKLY_FOOD_CAP = 2;
export const BRONZE_FOOD_CHANCE = 0.3;

const shift = (day, n) => { const d = new Date(day + 'T12:00:00+07:00'); d.setUTCDate(d.getUTCDate() + n); return dayKey(d); };
// ISO week label (Monday start) of a Vietnam calendar day, e.g. 2026-W51.
export function isoWeek(day) {
  const d = new Date(day + 'T00:00:00Z'), wd = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - wd + 3);
  const year = d.getUTCFullYear(), jan4 = new Date(Date.UTC(year, 0, 4));
  const week = 1 + Math.round(((d - jan4) / 86400000 - 3 + ((jan4.getUTCDay() + 6) % 7)) / 7);
  return year + '-W' + String(week).padStart(2, '0');
}
export function weekDays(day) { const wd = (new Date(day + 'T00:00:00Z').getUTCDay() + 6) % 7; return Array.from({ length: 7 }, (_, i) => shift(day, i - wd)); }

const studied = s => s.count > 0 && s.completed !== false;
export function studyDays(state) { return [...new Set(state.sessions.filter(studied).map(s => s.date))].sort(); }

// Milestones reached so far. A reason is unique, so each milestone opens exactly one bag.
export function earnedBags(state, today = dayKey()) {
  const bags = [], days = new Set(studyDays(state));
  if (state.sessions.some(s => s.date === today && studied(s) && s.count >= 4)) bags.push({ tier: 'bronze', reason: 'bronze:' + today });
  if (weekDays(today).filter(d => days.has(d)).length >= 5) bags.push({ tier: 'silver', reason: 'silver:' + isoWeek(today) });
  const firsts = Object.values(state.answers).filter(a => !a.firstAssisted).sort((a, b) => (a.firstDate || '').localeCompare(b.firstDate || ''));
  for (let k = 25; k <= firsts.length; k += 25) {
    const block = firsts.slice(k - 25, k);
    if (block.filter(a => a.firstCorrect).length >= 20) bags.push({ tier: 'gold', reason: 'gold:' + k });
  }
  const streak = currentStreak(state, today);
  for (let k = 30; k <= streak; k += 30) bags.push({ tier: 'diamond', reason: 'diamond:streak:' + shift(today, k - streak) });
  return bags;
}

// Draws the bag's content. Food is capped per week; past the cap the bag holds a rare sticker instead.
export function drawReward({ tier, foodThisWeek = 0, cap = DEFAULT_WEEKLY_FOOD_CAP, lastItem = null, owned = [], rng = Math.random }) {
  const pick = list => { const pool = list.length > 1 ? list.filter(x => x.id !== lastItem) : list; return pool[Math.floor(rng() * pool.length) % pool.length]; };
  const sticker = rare => { const all = STICKERS.filter(s => s.rare === rare), fresh = all.filter(s => !owned.includes(s.id)); return { kind: 'sticker', item: pick(fresh.length ? fresh : all).id }; };
  const foodAllowed = foodThisWeek < cap;
  if (tier === 'bronze') return foodAllowed && rng() < BRONZE_FOOD_CHANCE ? { kind: 'food', item: 'poca' } : sticker(false);
  if (!foodAllowed) return { ...sticker(true), capped: true };
  return { kind: 'food', item: pick(FOODS.filter(f => f.tier === tier)).id };
}
export const itemName = id => (FOODS.find(f => f.id === id) || STICKERS.find(s => s.id === id))?.name || id;
