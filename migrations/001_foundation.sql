CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY,
  handle TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  title TEXT,
  rating INTEGER NOT NULL DEFAULT 1200,
  country TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS games (
  id TEXT PRIMARY KEY,
  white_id TEXT NOT NULL REFERENCES players(id),
  black_id TEXT NOT NULL REFERENCES players(id),
  result TEXT NOT NULL,
  time_control TEXT NOT NULL,
  played_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS games_white_id_idx ON games (white_id);
CREATE INDEX IF NOT EXISTS games_black_id_idx ON games (black_id);
