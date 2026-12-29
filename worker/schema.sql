CREATE TABLE IF NOT EXISTS game_results (
  user_id TEXT NOT NULL,
  id TEXT NOT NULL,
  date TEXT NOT NULL,
  word TEXT NOT NULL,
  won INTEGER NOT NULL,
  attempts INTEGER NOT NULL,
  mode TEXT NOT NULL DEFAULT 'standard' CHECK (mode IN ('standard', 'hard')),
  PRIMARY KEY (user_id, id)
);

CREATE INDEX IF NOT EXISTS game_results_user_date ON game_results (user_id, date DESC);

CREATE TABLE IF NOT EXISTS one_shot_results (
  user_id TEXT NOT NULL,
  id TEXT NOT NULL,
  date TEXT NOT NULL,
  word TEXT NOT NULL,
  won INTEGER NOT NULL CHECK (won IN (0, 1)),
  attempts INTEGER NOT NULL CHECK (attempts IN (0, 1)),
  elapsed_seconds INTEGER NOT NULL CHECK (elapsed_seconds BETWEEN 0 AND 120),
  CHECK ((attempts = 0 AND won = 0 AND elapsed_seconds = 120) OR (attempts = 1 AND elapsed_seconds < 120)),
  PRIMARY KEY (user_id, id)
);

CREATE INDEX IF NOT EXISTS one_shot_results_user_date ON one_shot_results (user_id, date DESC);

CREATE TABLE IF NOT EXISTS leaderboard_profiles (
  user_id TEXT PRIMARY KEY NOT NULL,
  nickname TEXT NOT NULL COLLATE NOCASE UNIQUE,
  avatar TEXT NOT NULL DEFAULT 'sprout'
);
