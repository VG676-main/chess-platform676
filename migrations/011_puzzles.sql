CREATE TABLE IF NOT EXISTS puzzle_progress (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  puzzle_id TEXT NOT NULL,
  solved BOOLEAN NOT NULL DEFAULT FALSE,
  failed BOOLEAN NOT NULL DEFAULT FALSE,
  attempts INTEGER NOT NULL DEFAULT 0,
  best_time_ms INTEGER,
  last_mode TEXT NOT NULL DEFAULT 'untimed',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  solved_at TIMESTAMPTZ,
  UNIQUE (account_id, puzzle_id)
);

CREATE INDEX IF NOT EXISTS puzzle_progress_account_idx ON puzzle_progress (account_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS puzzle_daily (
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  puzzle_id TEXT NOT NULL,
  solved BOOLEAN NOT NULL DEFAULT FALSE,
  attempts INTEGER NOT NULL DEFAULT 0,
  time_ms INTEGER,
  mode TEXT NOT NULL DEFAULT 'untimed',
  solved_at TIMESTAMPTZ,
  PRIMARY KEY (account_id, day)
);
