import { fileURLToPath } from 'node:url';
// Minimal D1-compatible wrapper over node:sqlite for local preview and tests. Applies migrations/ on start.
import fs from 'node:fs'; import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
export function createD1(file = ':memory:', migrations = new URL('../migrations/', import.meta.url)) {
  const db = new DatabaseSync(file);
  const dir = migrations instanceof URL ? fileURLToPath(migrations) : migrations;
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.sql')).sort()) db.exec(fs.readFileSync(path.join(dir, f), 'utf8'));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async () => db.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    run: async () => { const r = db.prepare(sql).run(...args); return { success: true, meta: { changes: r.changes } }; },
  });
  return { prepare: sql => stmt(sql), raw: db };
}
