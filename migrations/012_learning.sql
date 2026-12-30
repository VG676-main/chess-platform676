CREATE TABLE IF NOT EXISTS opening_book (
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  line_id TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  favorite BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (account_id, line_id)
);

CREATE TABLE IF NOT EXISTS training_progress (
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  item_id TEXT NOT NULL,
  solved BOOLEAN NOT NULL DEFAULT FALSE,
  attempts INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (account_id, kind, item_id)
);
