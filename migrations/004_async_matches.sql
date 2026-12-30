CREATE TABLE IF NOT EXISTS matches (
  id TEXT PRIMARY KEY,
  invite_token TEXT NOT NULL UNIQUE,
  creator_id TEXT NOT NULL REFERENCES accounts(id),
  opponent_id TEXT REFERENCES accounts(id),
  creator_color TEXT NOT NULL,
  white_id TEXT REFERENCES accounts(id),
  black_id TEXT REFERENCES accounts(id),
  status TEXT NOT NULL,
  fen TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 0,
  response_days INTEGER,
  turn_deadline_at TIMESTAMPTZ,
  draw_offered_by TEXT REFERENCES accounts(id),
  result TEXT,
  end_reason TEXT,
  rematch_of TEXT REFERENCES matches(id),
  rematch_offered_by TEXT REFERENCES accounts(id),
  rematch_match_id TEXT REFERENCES matches(id),
  recorded_game_id TEXT REFERENCES games(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at TIMESTAMPTZ,
  last_move_at TIMESTAMPTZ,
  CONSTRAINT matches_creator_color_check CHECK (creator_color IN ('white', 'black', 'random')),
  CONSTRAINT matches_status_check CHECK (status IN ('pending', 'active', 'finished', 'declined', 'cancelled')),
  CONSTRAINT matches_response_days_check CHECK (response_days IS NULL OR response_days IN (1, 3, 7)),
  CONSTRAINT matches_result_check CHECK (result IS NULL OR result IN ('1-0', '0-1', '1/2-1/2'))
);

CREATE INDEX IF NOT EXISTS matches_creator_id_idx ON matches (creator_id, status);
CREATE INDEX IF NOT EXISTS matches_opponent_id_idx ON matches (opponent_id, status);
CREATE INDEX IF NOT EXISTS matches_white_id_idx ON matches (white_id);
CREATE INDEX IF NOT EXISTS matches_black_id_idx ON matches (black_id);

CREATE TABLE IF NOT EXISTS match_moves (
  id TEXT PRIMARY KEY,
  match_id TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  ply INTEGER NOT NULL,
  client_move_id TEXT NOT NULL,
  san TEXT NOT NULL,
  from_square TEXT NOT NULL,
  to_square TEXT NOT NULL,
  promotion TEXT,
  fen_after TEXT NOT NULL,
  played_by TEXT NOT NULL REFERENCES accounts(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (match_id, ply),
  UNIQUE (match_id, client_move_id)
);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  match_id TEXT REFERENCES matches(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  body TEXT NOT NULL,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS notifications_account_id_idx ON notifications (account_id, created_at DESC);
