ALTER TABLE game_history ADD COLUMN IF NOT EXISTS analysis_json TEXT;
ALTER TABLE game_history ADD COLUMN IF NOT EXISTS analysis_level TEXT;
ALTER TABLE game_history ADD COLUMN IF NOT EXISTS analysis_updated_at TIMESTAMPTZ;
