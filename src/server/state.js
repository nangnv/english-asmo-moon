// The learner's progress lives in one D1 row, same JSON shape as the browser state.
// Writes use optimistic concurrency so two devices never silently overwrite each other.
import { validateBackup } from '../core.js';
import { httpError } from './http.js';

const validQuestion = q => q && typeof q.id === 'string' && q.id.startsWith('ai-') && q.id.length < 120 && typeof q.prompt === 'string' && q.prompt.length <= 2500
  && Array.isArray(q.choices) && q.choices.length === 4 && q.choices.every(c => typeof c === 'string' && c.length < 1000)
  && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4 && typeof q.category === 'string' && typeof q.passage === 'string' && q.passage.length <= 6000;

export function validateState(input, bank) {
  const generated = Array.isArray(input?.generated) ? input.generated : [];
  if (generated.length > 2000 || !generated.every(validQuestion)) throw httpError(400, 'Câu hỏi AI trong tiến độ không hợp lệ.');
  let state;
  try { state = validateBackup(structuredClone(input), [...bank, ...generated]); } catch (e) { throw httpError(400, e.message); }
  state.generated = generated;
  return state;
}

export async function loadState(db) {
  const row = await db.prepare('SELECT state, updated_at FROM learner_state WHERE id = ?').bind('learner').first();
  return row ? { state: JSON.parse(row.state), updatedAt: Number(row.updated_at) } : { state: null, updatedAt: 0 };
}

// baseUpdatedAt is the version the device last saw; a stale write gets 409 and the server copy.
export async function saveState(db, state, baseUpdatedAt, now = Date.now()) {
  const current = await loadState(db);
  if (current.updatedAt && current.updatedAt !== baseUpdatedAt) { const e = httpError(409, 'Tiến độ đã được cập nhật từ thiết bị khác.'); e.current = current; throw e; }
  const updatedAt = Math.max(now, current.updatedAt + 1);
  await db.prepare('INSERT INTO learner_state (id, state, updated_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET state = excluded.state, updated_at = excluded.updated_at')
    .bind('learner', JSON.stringify(state), updatedAt).run();
  return updatedAt;
}

export async function getSetting(db, key, fallback) {
  const row = await db.prepare('SELECT value FROM settings WHERE key = ?').bind(key).first();
  return row ? JSON.parse(row.value) : fallback;
}
export async function setSetting(db, key, value) {
  await db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(key, JSON.stringify(value)).run();
}
