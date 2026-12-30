ALTER TABLE accounts ADD COLUMN IF NOT EXISTS adaptive_elo INTEGER NOT NULL DEFAULT 1000;
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS adaptive_enabled BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE accounts ADD COLUMN IF NOT EXISTS bot_dialogues BOOLEAN NOT NULL DEFAULT TRUE;

CREATE TABLE IF NOT EXISTS bot_series (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  character_id TEXT NOT NULL,
  target_elo INTEGER NOT NULL,
  target_wins INTEGER NOT NULL,
  user_wins INTEGER NOT NULL DEFAULT 0,
  bot_wins INTEGER NOT NULL DEFAULT 0,
  draws INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at TIMESTAMPTZ,
  CONSTRAINT bot_series_status_check CHECK (status IN ('active', 'finished'))
);

CREATE INDEX IF NOT EXISTS bot_series_account_status_idx ON bot_series (account_id, status);

CREATE TABLE IF NOT EXISTS bot_tournaments (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  level TEXT NOT NULL,
  stage_index INTEGER NOT NULL DEFAULT 0,
  stage_wins INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at TIMESTAMPTZ,
  CONSTRAINT bot_tournaments_status_check CHECK (status IN ('active', 'finished', 'failed'))
);

CREATE INDEX IF NOT EXISTS bot_tournaments_account_status_idx ON bot_tournaments (account_id, status);

CREATE TABLE IF NOT EXISTS bot_games (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  character_id TEXT NOT NULL,
  bot_name TEXT NOT NULL,
  bot_elo INTEGER NOT NULL,
  target_elo INTEGER NOT NULL,
  archetype TEXT NOT NULL,
  mode TEXT NOT NULL,
  player_color TEXT NOT NULL,
  start_fen TEXT NOT NULL,
  fen TEXT NOT NULL,
  status TEXT NOT NULL,
  result TEXT,
  end_reason TEXT,
  version INTEGER NOT NULL DEFAULT 0,
  clock_id TEXT NOT NULL,
  white_ms INTEGER,
  black_ms INTEGER,
  increment_ms INTEGER NOT NULL DEFAULT 0,
  turn_started_at TIMESTAMPTZ,
  draw_offered_by TEXT,
  greeting TEXT,
  reaction TEXT,
  series_id TEXT REFERENCES bot_series(id) ON DELETE SET NULL,
  tournament_id TEXT REFERENCES bot_tournaments(id) ON DELETE SET NULL,
  client_move_ids TEXT NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at TIMESTAMPTZ,
  CONSTRAINT bot_games_player_color_check CHECK (player_color IN ('w', 'b')),
  CONSTRAINT bot_games_status_check CHECK (status IN ('active', 'finished')),
  CONSTRAINT bot_games_result_check CHECK (result IS NULL OR result IN ('1-0', '0-1', '1/2-1/2'))
);

CREATE INDEX IF NOT EXISTS bot_games_account_status_idx ON bot_games (account_id, status);
CREATE INDEX IF NOT EXISTS bot_games_account_character_idx ON bot_games (account_id, character_id);

CREATE TABLE IF NOT EXISTS bot_game_moves (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL REFERENCES bot_games(id) ON DELETE CASCADE,
  ply INTEGER NOT NULL,
  san TEXT NOT NULL,
  uci TEXT NOT NULL,
  played_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT bot_game_moves_played_by_check CHECK (played_by IN ('user', 'bot')),
  UNIQUE (game_id, ply)
);
