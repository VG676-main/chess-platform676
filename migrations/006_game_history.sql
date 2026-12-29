ALTER TABLE accounts ADD COLUMN IF NOT EXISTS show_game_history BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE matches ADD COLUMN IF NOT EXISTS white_rating_start INTEGER;
ALTER TABLE matches ADD COLUMN IF NOT EXISTS black_rating_start INTEGER;
ALTER TABLE bot_games ADD COLUMN IF NOT EXISTS player_rating_start INTEGER;

CREATE TABLE IF NOT EXISTS game_history (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  source TEXT NOT NULL,
  source_id TEXT NOT NULL,
  white_name TEXT NOT NULL,
  black_name TEXT NOT NULL,
  white_avatar TEXT,
  black_avatar TEXT,
  white_rating INTEGER,
  black_rating INTEGER,
  player_color TEXT NOT NULL,
  opponent_name TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL,
  finished_at TIMESTAMPTZ NOT NULL,
  result TEXT NOT NULL,
  outcome TEXT NOT NULL,
  end_reason TEXT,
  move_count INTEGER NOT NULL,
  start_fen TEXT NOT NULL,
  final_fen TEXT NOT NULL,
  moves_json TEXT NOT NULL,
  pgn TEXT NOT NULL,
  CONSTRAINT game_history_source_check CHECK (source IN ('bot', 'match')),
  CONSTRAINT game_history_color_check CHECK (player_color IN ('w', 'b')),
  CONSTRAINT game_history_result_check CHECK (result IN ('1-0', '0-1', '1/2-1/2')),
  CONSTRAINT game_history_outcome_check CHECK (outcome IN ('win', 'loss', 'draw')),
  CONSTRAINT game_history_account_source_key UNIQUE (account_id, source, source_id)
);

CREATE INDEX IF NOT EXISTS game_history_account_finished_idx ON game_history (account_id, finished_at DESC);
