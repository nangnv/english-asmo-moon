-- Moonie English D1 schema. One learner per deployment; parents read, the learner writes progress.
CREATE TABLE IF NOT EXISTS learner_state (
  id TEXT PRIMARY KEY,               -- always 'learner'
  state TEXT NOT NULL,               -- JSON, same shape as the browser state (src/core.js)
  updated_at INTEGER NOT NULL        -- ms epoch, used for optimistic concurrency
);
CREATE TABLE IF NOT EXISTS rewards (
  id TEXT PRIMARY KEY,
  tier TEXT NOT NULL,                -- bronze | silver | gold | diamond
  kind TEXT NOT NULL,                -- food | sticker
  item TEXT NOT NULL,                -- item id from src/rewards.js
  reason TEXT NOT NULL,              -- milestone key, unique per tier + period
  status TEXT NOT NULL,              -- owed | approved | delivered | declined (stickers start delivered)
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS rewards_reason ON rewards(reason);
CREATE TABLE IF NOT EXISTS ai_usage (
  month TEXT NOT NULL,               -- YYYY-MM, Asia/Ho_Chi_Minh
  model TEXT NOT NULL,
  input_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  usd REAL NOT NULL DEFAULT 0,
  PRIMARY KEY (month, model)
);
CREATE TABLE IF NOT EXISTS telegram_chats (
  chat_id TEXT PRIMARY KEY,
  role TEXT NOT NULL,                -- parent | child
  name TEXT NOT NULL DEFAULT '',
  linked_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
