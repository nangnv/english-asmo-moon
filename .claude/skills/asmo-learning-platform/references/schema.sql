-- Schema D1 đích cho ASMO Quest. Chỉ dùng sau khi người dùng chốt hosting Cloudflare Workers.
-- Thời gian lưu dạng ISO 8601, ngày học dạng YYYY-MM-DD theo Asia/Ho_Chi_Minh.

CREATE TABLE learners (
  id TEXT PRIMARY KEY,
  nickname TEXT NOT NULL,            -- tên gọi phụ huynh đặt, không phải họ tên
  daily_minutes INTEGER NOT NULL DEFAULT 20,
  study_days TEXT NOT NULL DEFAULT '[1,2,3,4,5]',
  remind_at TEXT NOT NULL DEFAULT '19:00',
  created_at TEXT NOT NULL
);

CREATE TABLE skills (
  id TEXT PRIMARY KEY,               -- ví dụ grammar.reported_speech
  category TEXT NOT NULL CHECK (category IN ('vocab','grammar','cloze','reading','writing','listening')),
  label_vi TEXT NOT NULL,
  sort INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE items (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  skills TEXT NOT NULL,              -- JSON array các skills.id
  level INTEGER NOT NULL CHECK (level BETWEEN 1 AND 5),
  body TEXT NOT NULL,                -- JSON: prompt, choices, answer, explanation, passage
  source TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('pending','approved','rejected')),
  created_at TEXT NOT NULL
);
CREATE INDEX items_status_category ON items(status, category);

CREATE TABLE attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  learner_id TEXT NOT NULL REFERENCES learners(id),
  item_id TEXT NOT NULL REFERENCES items(id),
  day TEXT NOT NULL,
  choice INTEGER NOT NULL,
  correct INTEGER NOT NULL,
  first_exposure INTEGER NOT NULL,   -- 1 nếu là lần đầu gặp câu
  assisted INTEGER NOT NULL,         -- 1 nếu đã xem gợi ý trước khi làm
  seconds REAL,
  mode TEXT NOT NULL,                -- daily, diagnostic, review, mock, skill
  created_at TEXT NOT NULL
);
CREATE INDEX attempts_learner_day ON attempts(learner_id, day);
CREATE INDEX attempts_learner_item ON attempts(learner_id, item_id);

CREATE TABLE mastery (
  learner_id TEXT NOT NULL,
  skill_id TEXT NOT NULL,
  score REAL NOT NULL DEFAULT 50,
  n INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (learner_id, skill_id)
);

CREATE TABLE goals (
  id TEXT PRIMARY KEY,
  learner_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('asmo','school','cambridge','ielts','custom')),
  title TEXT NOT NULL,
  target_date TEXT,
  targets TEXT NOT NULL DEFAULT '{}', -- JSON {skill_or_category: score}
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE plan_days (
  learner_id TEXT NOT NULL,
  day TEXT NOT NULL,
  items TEXT NOT NULL,               -- JSON array item id
  reasons TEXT NOT NULL DEFAULT '{}',
  done_count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (learner_id, day)
);

CREATE TABLE badges (
  learner_id TEXT NOT NULL,
  badge_id TEXT NOT NULL,
  earned_day TEXT NOT NULL,
  PRIMARY KEY (learner_id, badge_id)
);

CREATE TABLE recipients (
  id TEXT PRIMARY KEY,
  learner_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('parent','learner')),
  channel TEXT NOT NULL CHECK (channel IN ('zalo','email','webpush')),
  address TEXT NOT NULL,             -- chat_id, email hoặc push subscription JSON
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE notify_log (
  day TEXT NOT NULL,
  kind TEXT NOT NULL,                -- remind, daily_report, weekly_report
  recipient_id TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (day, kind, recipient_id)
);

CREATE TABLE ai_cost_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  month TEXT NOT NULL,               -- YYYY-MM
  purpose TEXT NOT NULL,
  model TEXT NOT NULL,
  input_tokens INTEGER NOT NULL,
  output_tokens INTEGER NOT NULL,
  usd REAL NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX ai_cost_month ON ai_cost_log(month);
