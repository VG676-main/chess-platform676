DROP TABLE IF EXISTS games;
DROP TABLE IF EXISTS players;

CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  email_normalized TEXT NOT NULL UNIQUE,
  nickname TEXT NOT NULL,
  nickname_normalized TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  email_verified_at TIMESTAMPTZ,
  bio TEXT NOT NULL DEFAULT '',
  rating INTEGER NOT NULL DEFAULT 1200,
  max_rating INTEGER NOT NULL DEFAULT 1200,
  avatar_bytes BYTEA,
  avatar_mime TEXT,
  profile_visibility TEXT NOT NULL DEFAULT 'public',
  show_stats BOOLEAN NOT NULL DEFAULT TRUE,
  show_bio BOOLEAN NOT NULL DEFAULT TRUE,
  show_rating_history BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT accounts_visibility_check CHECK (profile_visibility IN ('public', 'private'))
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS sessions_account_id_idx ON sessions (account_id);

CREATE TABLE IF NOT EXISTS auth_tokens (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT auth_tokens_purpose_check CHECK (purpose IN ('verify_email', 'reset_password'))
);

CREATE INDEX IF NOT EXISTS auth_tokens_account_id_idx ON auth_tokens (account_id);

CREATE TABLE IF NOT EXISTS login_attempts (
  id TEXT PRIMARY KEY,
  email_normalized TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS login_attempts_email_idx ON login_attempts (email_normalized, created_at);

CREATE TABLE IF NOT EXISTS games (
  id TEXT PRIMARY KEY,
  white_id TEXT NOT NULL REFERENCES accounts(id),
  black_id TEXT NOT NULL REFERENCES accounts(id),
  result TEXT NOT NULL,
  time_control TEXT NOT NULL,
  white_rating_after INTEGER,
  black_rating_after INTEGER,
  played_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT games_result_check CHECK (result IN ('1-0', '0-1', '1/2-1/2'))
);

CREATE INDEX IF NOT EXISTS games_white_id_idx ON games (white_id);
CREATE INDEX IF NOT EXISTS games_black_id_idx ON games (black_id);

CREATE TABLE IF NOT EXISTS rating_points (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  game_id TEXT REFERENCES games(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS rating_points_account_id_idx ON rating_points (account_id, recorded_at);

CREATE TABLE IF NOT EXISTS account_achievements (
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  achievement_id TEXT NOT NULL,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (account_id, achievement_id)
);

CREATE TABLE IF NOT EXISTS email_outbox (
  id TEXT PRIMARY KEY,
  recipient TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
